> [!definicao]
>
> Três serviços dividem o trabalho: o **EC2** roda o PHP, o **RDS** guarda os textos e o **EFS** guarda as fotos em um disco que todas as máquinas enxergam ao mesmo tempo.

> [!analogia] Cozinheiros de plantão
>
> Os cozinheiros (EC2) chegam uniformizados e com a receita decorada. Qualquer um pode faltar. A **despensa** (EFS) e o **caderno de pedidos** (RDS) ficam na parede, no mesmo lugar para todos. Nenhum cozinheiro leva o caderno para casa.

```animacao
cozinheiros-de-plantao-aws
```

## Quem entra em quem

```hcl principal.tf, as portas
resource "aws_vpc_security_group_ingress_rule" "portas" {
  for_each = {
    site  = { em = aws_security_group.site.id, de = var.porta_do_balanceador, porta = 80 }
    banco = { em = aws_security_group.banco.id, de = aws_security_group.site.id, porta = 3306 }
    disco = { em = aws_security_group.disco.id, de = aws_security_group.site.id, porta = 2049 }
  }
  security_group_id            = each.value.em
  referenced_security_group_id = each.value.de
  ip_protocol                  = "tcp"
  from_port                    = each.value.porta
  to_port                      = each.value.porta
}
```

Três setas: o balanceador fala com o site, o site fala com o banco e com o disco. Nenhuma porta de administração aparece: para entrar em uma máquina, use o [Session Manager](/conceitos/conectar-com-session-manager-no-ec2), que não abre nada.

## A máquina que nasce pronta

A **imagem** (AMI) já traz nginx, PHP, WordPress, tema e plugins, montada por um robô e testada. Ao ligar, falta pouco:

```bash ligar.sh
#!/bin/bash
# roda quando a máquina nasce; o programa já está na imagem
set -euo pipefail

mkdir -p /var/www/site/wp-content/uploads
echo "${disco}:/ /var/www/site/wp-content/uploads efs _netdev,tls,iam,accesspoint=${ponto},noresvport 0 0" >> /etc/fstab
mount -a -t efs

# a senha do banco troca a cada 7 dias: este roteiro confere de cinco em cinco minutos
cat > /usr/local/bin/senha.sh <<'FIM'
#!/bin/bash
set -euo pipefail
umask 077
segredo=$(aws secretsmanager get-secret-value --secret-id "${segredo}" --query SecretString --output text)
{
  echo '[www]'
  echo 'env[BANCO_HOST] = "${banco}"'
  jq -r '"env[BANCO_USUARIO] = \"" + .username + "\"", "env[BANCO_SENHA] = \"" + (.password | gsub("(?<c>[\"\\\\$])"; "\\" + .c)) + "\""' <<< "$segredo"
} > /run/banco.conf
cmp -s /run/banco.conf /etc/php-fpm.d/banco.conf && exit 0
install -m 600 /run/banco.conf /etc/php-fpm.d/banco.conf
systemctl reload-or-restart php-fpm
FIM
chmod 700 /usr/local/bin/senha.sh
/usr/local/bin/senha.sh
echo '*/5 * * * * root /usr/local/bin/senha.sh' > /etc/cron.d/senha
systemctl restart nginx
```

Passo a passo:

1. Monta o EFS na pasta de fotos, com a conexão criptografada (`tls`) e usando a permissão da própria máquina (`iam`).
2. Busca a senha no cofre e entrega ao PHP.
3. Repete a busca a cada cinco minutos.

O terceiro passo resolve uma armadilha. Com `manage_master_user_password`, a AWS **troca a senha a cada 7 dias**. Sem ele, o site funcionaria por uma semana e cairia em uma madrugada qualquer.

## O WordPress sem nada escrito

```php wp-config.php
<?php
// nada escrito aqui: a máquina recebe estes valores ao nascer
define('DB_NAME', 'wp');
define('DB_USER', getenv('BANCO_USUARIO'));
define('DB_PASSWORD', getenv('BANCO_SENHA'));
define('DB_HOST', getenv('BANCO_HOST'));
define('MYSQL_CLIENT_FLAGS', MYSQLI_CLIENT_SSL);

// o programa vem pronto na imagem: ninguém instala plugin pelo painel
define('DISALLOW_FILE_MODS', true);
define('AUTOMATIC_UPDATER_DISABLED', true);
define('DISABLE_WP_CRON', true); // uma tarefa agendada chama o wp-cron, e não cada visita

// atrás do CloudFront e do balanceador, a conexão chega em HTTP
if (($_SERVER['HTTP_CLOUDFRONT_FORWARDED_PROTO'] ?? '') === 'https') {
    $_SERVER['HTTPS'] = 'on';
}

foreach (['AUTH_KEY', 'SECURE_AUTH_KEY', 'LOGGED_IN_KEY', 'NONCE_KEY', 'AUTH_SALT', 'SECURE_AUTH_SALT', 'LOGGED_IN_SALT', 'NONCE_SALT'] as $nome) {
    define($nome, getenv('WP_' . $nome));
}
$table_prefix = 'q_';
require_once __DIR__ . '/wp-settings.php';
```

- `DISALLOW_FILE_MODS` desliga a instalação pelo painel. Um plugin instalado em **uma** das máquinas sumiria quando ela fosse trocada, e as outras nem o teriam. De quebra, quem roubar uma senha de redator não consegue enfiar código no site.
- As oito chaves precisam ser **iguais** em todas as máquinas. Se cada uma sortear as suas, a pessoa perde o login ao cair em outra.
- `DISABLE_WP_CRON` tira a tarefa agendada das visitas. Quem chama passa a ser um relógio de verdade, a cada minuto, em **uma** máquina por vez.

## O grupo que se repõe

```hcl principal.tf, as máquinas
resource "aws_autoscaling_group" "site" {
  name                      = "wp"
  min_size                  = 2
  max_size                  = 6
  vpc_zone_identifier       = var.subredes_programas
  target_group_arns         = [var.grupo_de_destino]
  health_check_type         = "ELB"
  health_check_grace_period = 120
  launch_template {
    id      = aws_launch_template.site.id
    version = aws_launch_template.site.latest_version
  }
  instance_refresh {
    strategy = "Rolling"
    preferences {
      min_healthy_percentage = 100
      auto_rollback          = true
    }
  }
}
```

No mínimo duas, em zonas diferentes. Uma parou de responder? O grupo a desliga e cria outra. Publicar é trocar a imagem: o `instance_refresh` liga as novas, espera ficarem saudáveis e desliga as antigas. Se as novas falharem, ele volta.

## O cuidado com o disco dividido

Cada operação no EFS atravessa a rede, e leva perto de um milésimo de segundo em vez de microssegundos. Para abrir **uma foto**, ninguém nota. Para o PHP abrir 600 arquivos a cada página, é mais de meio segundo perdido. É o motivo de o programa ficar no disco da máquina.

O EFS também cobra por GB, bem mais que o S3. A regra `AFTER_30_DAYS` move as fotos antigas para uma classe de acesso raro, muito mais barata.

A seguir, [cache, imagens e CDN](/conceitos/wordpress-na-aws-cache-imagens-e-cdn).

> [!atencao] Entrar na máquina para consertar
>
> O redator reclama, alguém entra em uma das máquinas e ajusta um arquivo. Funcionou! Na terça, o grupo troca a máquina, e o defeito volta sem explicação. Conserto de verdade vai para a **imagem**.

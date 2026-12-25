Segurança é feita em **camadas**. Nenhum controle sozinho resolve tudo: a ideia é que a falha de um não entregue a máquina.

```fluxo
Identidade: cada pessoa com a própria conta
Atualização: sistema com suporte e corrigido
Rede: só as portas necessárias abertas
Permissões: cada serviço com o mínimo
Segredos: fora do Git e dos logs
Monitoramento: saber quando algo estranho acontece
Backup: conseguir voltar
```

> [!definicao]
>
> **Hardening** é reduzir a superfície de ataque: tirar ou restringir tudo o que não é necessário, sem quebrar a operação.

## Por onde começar

### 1. Atualize

Versão sem suporte não recebe correção. Ligue as atualizações automáticas de segurança.

### 2. Feche a entrada

SSH só com chave e firewall negando a entrada por padrão.

### 3. Tire o que não usa

Cada serviço ouvindo é uma porta a mais para proteger.

### 4. Não rode como root

Aplicação com usuário próprio, sem shell e sem sudo.

---

```bash
sudo ss -tulpn                               # o que está ouvindo?
sudo systemctl disable --now cups            # desligue o que não usa
systemctl list-unit-files --state=enabled    # o que inicia no boot
sudo apt install unattended-upgrades         # correções automáticas
```

## Onde os segredos vazam

- **Git:** apagar no commit seguinte não resolve, porque o histórico guarda.
- **Histórico:** o que você digita fica no `~/.bash_history`.
- **Logs:** cabeçalhos e corpos de requisição inteiros.
- **Arquivos:** um `.env` com permissão `644`, que todos podem ler.

> [!atencao] Vazou? Troque
>
> Apagar o arquivo não basta. Considere o segredo comprometido e gere outro.

## Ilusões comuns

> [!nao] Trocar a porta do SSH e achar que resolveu
>
> Diminui o barulho nos logs, mas uma varredura encontra a porta nova. Só ajuda como complemento de chave e firewall.

> [!nao] Colar uma lista de sysctl da internet
>
> Cada parâmetro tem efeito colateral. Mude só o que você entende e consegue medir.

> [!nao] Backup que o próprio servidor pode apagar
>
> Quem invade a máquina apaga também o backup. Guarde uma cópia em outra conta, protegida contra exclusão.

## Uma referência para seguir

Os **CIS Benchmarks** trazem listas prontas por distribuição. Use como guia e adapte ao seu risco, em vez de aplicar tudo às cegas.

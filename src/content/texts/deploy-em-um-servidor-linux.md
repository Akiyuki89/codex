O jeito que dá errado é conhecido: `git pull` e `npm install` direto na pasta que está atendendo usuários. Se algo falha no meio, o site fica com metade de cada versão.

## Uma pasta por versão

Cada publicação vai para uma pasta nova. Um link simbólico diz qual está valendo.

```arvore
/opt/minha-api
├── atual -> versoes/2026-12-23-a1b2c3
└── versoes/
    ├── 2026-12-20-9f8e7d/
    └── 2026-12-23-a1b2c3/
```

No serviço do systemd, a pasta de trabalho é `/opt/minha-api/atual`.

```animacao
deploy-com-link
```

## O script

```bash publicar.sh
#!/usr/bin/env bash
set -euo pipefail

base=/opt/minha-api
pacote="$1"                 # .tar.gz já construído no CI
versao="$2"                 # ex.: 2026-12-23-a1b2c3
nova="$base/versoes/$versao"
anterior="$(readlink "$base/atual" || true)"

ativar() {
  ln -sfn "$1" "$base/atual.novo"
  mv -T "$base/atual.novo" "$base/atual"   # troca de uma vez só
  systemctl restart minha-api
}

mkdir -p "$nova"
tar -xzf "$pacote" -C "$nova"
ativar "versoes/$versao"

if ! curl -fsS --retry 10 --retry-delay 1 --retry-all-errors \
  --max-time 2 -o /dev/null http://127.0.0.1:3000/health; then
  echo "falhou: voltando para ${anterior:-nenhuma}" >&2
  [[ -n "$anterior" ]] && ativar "$anterior"
  exit 1
fi

echo "no ar: $versao"
```

O `mv -T` substitui o link em uma operação só. Não existe um instante em que `atual` não aponte para lugar nenhum.

## Voltar atrás

A versão anterior continua no disco. Voltar é apontar o link e reiniciar, em segundos, sem baixar nem construir nada.

> [!atencao] O banco não volta com o link
>
> Se a versão nova apagou uma coluna, a antiga vai quebrar. Faça mudanças de banco **compatíveis** com as duas: primeiro acrescente, depois migre e só remova em um deploy futuro.

## Boas práticas

- **Construa no CI:** o servidor só recebe o pacote pronto. O que foi testado é o que sobe.
- **Uma vez só:** o mesmo pacote vai para teste e produção. Muda apenas a configuração.
- **Limpe as antigas:** guarde as últimas cinco versões e apague o resto.
- **Usuário de deploy:** com sudo só para reiniciar aquele serviço.

> [!nao] "Só um ajuste rápido" direto no servidor
>
> Editar um arquivo em produção faz o servidor ficar diferente do repositório. O próximo deploy apaga o ajuste, e o erro volta sem explicação.

O reinício ainda causa uma pausa curta. Para zerá-la, tenha duas instâncias atrás do nginx e reinicie uma por vez.

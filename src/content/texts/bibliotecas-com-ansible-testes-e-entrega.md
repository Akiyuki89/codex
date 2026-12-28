> [!definicao]
>
> O teste central de uma frota é a **segunda vez**: rode de novo e conte as mudanças. Zero prova duas coisas: a descrição está completa, e os servidores são iguais a ela.

> [!analogia] O jogo dos sete erros
>
> Duas fotos lado a lado. Uma é o que está escrito, a outra é o servidor. O `--check --diff` **circula as diferenças** sem encostar na foto. Você decide se corrige o servidor ou se foi a descrição que envelheceu.

```animacao
jogo-dos-sete-erros-ansible
```

## Os testes

```bash testes/rede.sh
#!/usr/bin/env bash
# Rode na mesa de trabalho, com o laboratório aberto.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
falhas=0
confere() { if [[ $2 == "$3" ]]; then echo "ok    $1"; else echo "ERRO  $1: esperava [$3], veio [$2]"; falhas=$((falhas + 1)); fi; }
h() { ansible-playbook -i inventarios/homologacao "$@" 2>&1; }
p() { ansible-playbook -i inventarios/producao "$@" 2>&1; }
mudancas() { grep -oE 'changed=[0-9]+' | awk -F= '{ s += $2 } END { print s }'; }
versoes() { ansible -i inventarios/producao catalogo -m command -a 'readlink /opt/catalogo/atual' | grep -o 'versoes/.*' | sort | uniq -c | xargs; }
em_h1() { ansible -i inventarios/homologacao catalogo-h1 -b -m shell -a "$1" 2>/dev/null; }

confere "o ansible-lint não reclama" "$(ansible-lint -q --offline >/dev/null 2>&1 && echo limpo)" limpo

echo "— iguais, de novo e de novo"
h site.yml >/dev/null
confere "a segunda vez não muda nada" "$(h site.yml | mudancas)" 0
em_h1 'sed -i s/96M/900M/ /etc/systemd/system/catalogo.service' >/dev/null
confere "a conferência acha o que mexeram à mão" "$(h site.yml --check --diff | grep -c '^-MemoryMax=900M')" 1
confere "e não conserta sem permissão" "$(em_h1 'grep -c 900M /etc/systemd/system/catalogo.service' | tail -1)" 1
h site.yml >/dev/null
confere "rodar de verdade conserta" "$(h site.yml | mudancas)" 0

echo "— segredos"
chave=$(ansible-vault view inventarios/homologacao/group_vars/all/cofre.yml | cut -d' ' -f2)
em_h1 'rm /etc/catalogo.env' >/dev/null
confere "o segredo não aparece na saída, nem com -vv --diff" "$(h site.yml -vv --diff | grep -c "$chave")" 0
confere "e chegou ao servidor" "$(em_h1 'grep ^CHAVE= /etc/catalogo.env | sha256sum')" \
  "$(printf 'catalogo-h1 | CHANGED | rc=0 >>\n'; echo "CHAVE=$chave" | sha256sum)"
confere "a senha de um ambiente não abre o outro" \
  "$(ANSIBLE_VAULT_IDENTITY_LIST=x@cofre/homologacao ansible-vault view inventarios/producao/group_vars/all/cofre.yml &>/dev/null && echo abriu || echo fechado)" fechado
saida=$(h site.yml -e catalogo_ambiente=prod)
confere "ambiente escrito errado é recusado" "$([[ $saida == *'must be one of'* ]] && echo recusado)" recusado

echo "— ondas"
p atualizar.yml -e catalogo_versao=1.0.0 >/dev/null
confere "primeiro, a versão antiga" "$(versoes)" "8 versoes/1.0.0"
confere "a versão boa chega aos oito" "$(p atualizar.yml -e catalogo_versao=1.1.0 >/dev/null; versoes)" "8 versoes/1.1.0"
ansible -i inventarios/producao catalogo -b -m file -a "path=/opt/catalogo/versoes/1.2.0 state=absent" >/dev/null
p atualizar.yml -e catalogo_versao=1.2.0 >/dev/null
confere "a versão ruim é recusada" "$?" 2
confere "e os oito continuam na anterior" "$(versoes)" "8 versoes/1.1.0"
confere "só a cobaia chegou a recebê-la" "$(ansible -i inventarios/producao catalogo -m command -a 'ls /opt/catalogo/versoes' | grep -c 1.2.0)" 1
exit $((falhas > 0))
```

```bash
docker exec bibliotecas-mesa testes/rede.sh
```

```text
ok    o ansible-lint não reclama
— iguais, de novo e de novo
ok    a segunda vez não muda nada
ok    a conferência acha o que mexeram à mão
ok    e não conserta sem permissão
ok    rodar de verdade conserta
— segredos
ok    o segredo não aparece na saída, nem com -vv --diff
ok    e chegou ao servidor
ok    a senha de um ambiente não abre o outro
ok    ambiente escrito errado é recusado
— ondas
ok    primeiro, a versão antiga
ok    a versão boa chega aos oito
ok    a versão ruim é recusada
ok    e os oito continuam na anterior
ok    só a cobaia chegou a recebê-la
```

O bloco inteiro leva perto de três minutos. As trocas de versão ocupam quase todo o tempo, porque esperam o balanceador confirmar cada passo.

## Achar o que mexeram à mão

No teste, alguém “só aumentou a memória” de um servidor. A conferência mostra a linha:

```bash
ansible-playbook -i inventarios/producao site.yml --check --diff
```

```diff
-MemoryMax=900M
+MemoryMax=96M
```

O sinal de menos é o que **está** no servidor, e o de mais é o que deveria estar. Antes de apagar a mudança, pergunte quem a fez. Às vezes aquele servidor precisava mesmo de mais memória, e o certo é mudar a descrição, para os oito.

## Do computador à produção

**O caminho de uma mudança**

```fluxo
Alguém propõe a mudança no Git
A esteira roda ansible-lint
site.yml em homologação, duas vezes: a segunda com zero mudanças
Uma pessoa revisa, com a saída do --check --diff da produção à vista
atualizar.yml em produção, em ondas
Toda noite, --check em produção: diferença vira aviso
```

Na esteira, a senha do cofre entra como segredo dela, e a chave SSH pertence a um usuário que só a esteira usa. O artigo [pipeline do Ansible](/conceitos/pipeline-do-ansible) mostra esse caminho em detalhe. Nós não montamos a esteira neste projeto.

## Antes de tocar na produção

- [ ] `./preparar.sh` rodado, e as senhas dos cofres guardadas num gerenciador
- [ ] A pasta `cofre/` fora do Git, conferida com `git status --ignored`
- [ ] O usuário `automacao` entra só com chave, e o `sudo` dele é registrado
- [ ] `atualizar.yml` testado com uma versão ruim, na homologação
- [ ] Duas portas de entrada, para que a troca de uma não derrube tudo
- [ ] Alguém sabe entrar nos servidores **sem** o Ansible, para o dia em que ele falhar

## Para ir além

1. **Pausa com olhos.** Depois da primeira onda, espere dois minutos e consulte a taxa de erros da cobaia. Acima do limite, chame o `rescue`.
2. **Faxina de versões.** Escreva a tarefa que mantém só as três pastas mais novas em `/opt/catalogo/versoes`. Prove que ela nunca apaga a que está em uso.
3. **Vinte de verdade.** Mude o inventário e o `abrir.sh` para vinte servidores, meça de novo com `forks` em 5 e em 20 e compare com a conta que fizemos.

> [!atencao] O que ficou de fora
>
> O programa é copiado do próprio repositório, e não de um lugar com versões assinadas. A porta de entrada é uma só. Não há HTTPS nem regra de firewall. E o Ansible **não apaga** o que não conhece: um serviço instalado à mão, que nenhuma role cita, continua invisível para a conferência.

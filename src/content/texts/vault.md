> [!definicao]
>
> O **Vault**, da HashiCorp, é um **cofre de segredos** para programas: guarda senhas e chaves, entrega a quem tem permissão, com prazo, e registra cada acesso. O **OpenBao** é uma continuação livre, mantida pela Linux Foundation, com os mesmos comandos básicos.

> [!analogia] O empréstimo de bolas no clube
>
> A bola não mora na mochila de ninguém. Você mostra a carteirinha, assina, e leva por uma hora. O tênis não empresta para quem é da natação. Se alguém sumir com uma, o caderno diz quem foi o último. E às seis todas voltam, lembrem ou não.

```animacao
bolas-do-clube
```

## Ver funcionar

Um cofre de **teste**, na própria máquina, com o OpenBao. O modo `-dev` guarda tudo na memória e serve só para aprender:

**A política**, que diz o que o portal pode:

```hcl portal.hcl
path "secret/data/portal/*" {
  capabilities = ["read"]
}
```

Só leitura, só na parte dele. O portal recebe um crachá ligado a essa política, com validade de quinze minutos. Com ele:

```bash portal.sh
bao kv get -field=senha secret/portal/banco | wc -c        # só o tamanho; nunca imprima um segredo
bao kv get -field=senha secret/cantina/banco
bao kv put secret/portal/banco senha=nova
```

```text saída
16
Error reading secret/data/cantina/banco
  permission denied
Error writing data to secret/data/portal/banco
  permission denied
```

A primeira funciona: dezesseis caracteres. As outras duas são recusadas, a da cantina porque não é dele, e a escrita porque só pode ler. Ninguém precisou escrever `if` no portal.

E o crachá sabe que vai vencer:

```text saída
{"politicas":["default","portal"],"validade_em_segundos":900}
```

## O que muda de verdade

| Antes | Com o cofre |
| --- | --- |
| senha em um arquivo no servidor | pedida ao iniciar |
| a mesma por cinco anos | prazo de horas |
| ninguém sabe quem leu | cada leitura anotada |
| trocar é um projeto | trocar em um lugar |

O passo seguinte é o mais interessante: o **segredo dinâmico**. O cofre **cria** uma conta no banco para aquele pedido, com validade de uma hora, e a apaga depois. Se vazar, já não existe.

## O problema do primeiro segredo

Para abrir o cofre, o portal precisa provar quem é. Com outra senha? Aí só mudamos o papel de lugar. A saída é usar uma identidade que **o ambiente** já dá: a conta de serviço do Kubernetes, a função da máquina na nuvem. O cofre confere com quem emitiu.

## Será que você precisa?

O cofre passa a ser a peça de que **tudo** depende. Se ele não abre, nada inicia.

| Situação | Suficiente |
| --- | --- |
| um servidor, dois sistemas | arquivo com permissão certa, ou credencial do `systemd` |
| tudo em uma nuvem | o cofre **da nuvem** |
| vários ambientes, equipes, exigência de registro | Vault ou OpenBao |

Uma escola com um portal quase nunca precisa de um Vault próprio. Precisa tirar a senha do código. Comece por [isso](/conceitos/segredos-fora-do-codigo).

## Se for usar

- [ ] Três ou cinco servidores, com cópia testada.
- [ ] Chaves de abertura divididas entre pessoas, ou abertura automática por um KMS.
- [ ] Token raiz **revogado** depois da instalação.
- [ ] Registro de auditoria ligado e enviado para fora. Sem conseguir registrar, o cofre recusa pedidos, e é de propósito.
- [ ] Prazo curto por padrão.
- [ ] Alarme para leitura em volume ou fora do costume.
- [ ] Nunca o modo `-dev` para algo de verdade.

## Vault ou OpenBao?

Em 2023 o Vault passou a uma licença que restringe uso por concorrentes. O OpenBao nasceu do último código livre. Para aprender, tanto faz. Para uma empresa, olhe a licença, o suporte e os recursos: com o tempo, os dois vão se afastando.

> [!nao] Rodado com OpenBao
>
> O cofre 2.7.4 ficou em `127.0.0.1`, em modo de teste, por segundos. Segredo dinâmico, abertura por KMS e vários servidores não foram executados.

> [!atencao] A conta dos lugares
>
> Escolha **uma** senha importante e conte em quantos lugares ela está escrita. Se passar de um, você já sabe por que o cofre existe.

## Fontes

- [OpenBao: documentação](https://openbao.org/docs/)
- [Vault: documentação](https://developer.hashicorp.com/vault/docs)

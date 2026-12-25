> [!definicao]
>
> Por dentro, o Git é um **banco de objetos que nunca mudam**. Cada um é identificado pelo hash do próprio conteúdo.

```animacao
objetos-do-git
```

## Os três objetos

### Blob

O conteúdo de um arquivo. Só os bytes, **sem o nome**. Dois arquivos iguais usam o mesmo blob.

### Tree

Uma pasta. Liga cada nome e permissão a um blob ou a outra tree.

### Commit

Aponta para a tree da raiz e guarda autor, data, mensagem e o commit anterior, chamado de pai.

---

Há um quarto, a **tag anotada**, que aponta para um commit.

## Veja com os seus olhos

```bash
git cat-file -p HEAD
```

```text
tree 4ddc316d228bb78740e2f128e02ecb20c8fc8a96
author Ana <ana@exemplo.com> 1798166441 -0300
committer Ana <ana@exemplo.com> 1798166441 -0300

um
```

```bash
git cat-file -p 'HEAD^{tree}'
```

```text
100644 blob 4734ad1a2feb87cfb9cbd476caefafd6086be643	ola.txt
040000 tree 4d593e935186bcc35450336864a1aad148210a14	src
```

Renomeie `ola.txt` para `oi.txt` e faça outro commit. O blob é **o mesmo**, `4734ad1`: só a tree mudou.

## Foto, não diferença

Cada commit descreve o projeto **inteiro**. O diff que você vê é calculado na hora, comparando duas fotos.

Isso não ocupa muito espaço, porque o que não mudou é só uma referência ao objeto que já existe. E, de tempos em tempos, o Git compacta tudo em *packfiles*, que guardam só as diferenças entre versões parecidas.

## Por que o hash importa

O hash do commit depende da tree, e do hash do pai, que depende do pai dele. Mudar um byte no passado muda **todos os hashes dali em diante**. É por isso que reescrever o histórico cria commits novos.

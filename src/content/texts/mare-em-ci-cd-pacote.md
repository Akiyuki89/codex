> [!definicao]
>
> Um **pacote imutável** é montado **uma vez** e nunca mais muda. O ambiente de ensaio e o de produção recebem o mesmo arquivo. O que muda entre eles é a configuração, que chega por fora.

> [!analogia] O envelope da prova
>
> A prova do concurso é impressa uma vez e lacrada. O mesmo envelope é aberto na frente dos candidatos. Ninguém **reimprime** a prova em cada cidade “a partir do mesmo arquivo”, porque a impressora de uma delas pode comer uma linha. O lacre garante que o que foi revisado é o que foi aplicado.

```animacao
envelope-da-prova-ci-cd
```

## O problema de montar duas vezes

Muita esteira monta o projeto para testar e **monta de novo** para publicar. Parece igual. Entre uma e outra, saiu uma versão nova de uma biblioteca, ou a máquina mudou. O que foi ao ar **nunca foi testado**.

## A tarefa que lacra

```js esteira/tarefas.mjs
pacote: {
  // Ordem, data e dono fixos: o mesmo conteúdo gera sempre os mesmos bytes.
  comando: ["sh", "-c", "tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner -c apps/api/servidor.mjs dist | gzip -n > pacote.tgz"],
  entradas: ["apps/api/servidor.mjs"],
  depende: ["site", ...REGIOES.map(tabela), "teste:calculo", "teste:api"],
  saidas: ["pacote.tgz"],
```

As opções do `tar` tiram do arquivo tudo o que não é conteúdo:

| Opção | O que ela fixa |
| --- | --- |
| `--sort=name` | A ordem dos arquivos, que varia com o disco |
| `--mtime=@0` | A data de cada arquivo |
| `--owner=0 --group=0 --numeric-owner` | O nome de quem montou |
| `gzip -n` | A data e o nome dentro do próprio gzip |

Depois disso, montar duas vezes dá **os mesmos bytes**. O teste apaga o cache, refaz tudo e compara byte a byte.

## O nome é a impressão digital

```bash
sha256sum pacote.tgz
```

As doze primeiras letras do resultado viram o nome da versão: `6a2cb23f7ad2`. Esse nome traz três presentes:

- **Publicar de novo o que já está no ar não faz nada.** A publicação compara os nomes e sai em um milésimo de segundo.
- **Voltar é exato.** “A versão de ontem” é um arquivo que ainda existe, e não uma montagem nova do código de ontem.
- **Qualquer um confere.** Se um byte mudou no caminho, o nome não bate.

## O que não entra

O número do commit ficou **fora** do pacote. Se entrasse, dois commits com o mesmo resultado dariam pacotes diferentes, e uma correção no texto do LEIAME publicaria o serviço de novo. A ligação entre commit e pacote fica no diário da publicação.

Senha, endereço do banco e porta também ficam fora. Chegam por variável, na hora de ligar:

```bash
PORTA=8080 VERSAO=6a2cb23f7ad2 node apps/api/servidor.mjs
```

## O mesmo arquivo, dois ambientes

```bash
CASA=ensaio COMANDO_URL=http://127.0.0.1:28581 PORTAS=28582,28583 \
  node entrega/publicar.mjs entregar/pacote.tgz 812
CASA=producao node entrega/publicar.mjs entregar/pacote.tgz 812
```

`812` é o número de ordem do commit, que você já vai entender para que serve.

> [!nao] Arrumar um arquivo direto no servidor
>
> “É só uma linha.” Funciona, e a partir daí a produção roda algo que não existe em pacote nenhum. Na próxima publicação, o conserto some, e o defeito volta com cara de novo.

> [!atencao] Reproduzível até onde?
>
> Mesmos bytes na mesma máquina e na mesma versão do Node, isso o teste prova. Entre máquinas diferentes, a versão do `gzip` pode mudar a compressão. Se você precisa provar a origem do pacote para outras empresas, procure por **atestado de procedência**, que o GitHub Actions também sabe gerar.

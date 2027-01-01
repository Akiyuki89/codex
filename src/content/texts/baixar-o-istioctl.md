> [!definicao]
>
> O **istioctl** é o comando de terminal do Istio. Ele instala, confere e investiga o mesh. Vem em uma pasta junto com os aplicativos de exemplo que vamos usar.

> [!analogia] A caixa do móvel
>
> Você compra a estante e, na caixa, vêm a **chave** que monta tudo e as **peças de amostra** para treinar. Sem a chave, dá para montar de outro jeito; com ela, é um parafuso por vez e na ordem.

```animacao
chave-da-estante-istio
```

## Linux e Mac

O script oficial descobre o seu sistema e baixa a versão pedida:

```bash
curl -sL https://istio.io/downloadIstio | ISTIO_VERSION=1.32.2 sh -
```

```text saída
Downloading istio-1.32.2 from https://github.com/istio/istio/releases/download/1.32.2/istio-1.32.2-linux-amd64.tar.gz ...
Istio 1.32.2 download complete!
The Istio release archive has been downloaded to the istio-1.32.2 directory.
To configure the istioctl client tool for your workstation,
add the /home/voce/istio-1.32.2/bin directory to your environment path variable with:
	 export PATH="$PATH:/home/voce/istio-1.32.2/bin"
Begin the Istio pre-installation check by running:
	 istioctl x precheck 
Try Istio in ambient mode
```

> [!sim] Rodar um script da internet
>
> O comando acima baixa e executa. Se a regra da sua empresa não permite, pegue o arquivo compactado na página de versões do projeto no GitHub e confira o código `sha256` publicado ao lado.

## Windows

Baixe `istio-1.32.2-win-amd64.zip` na página de versões, extraia e acrescente a pasta `bin` ao PATH. Quem usa WSL segue o passo do Linux.

## O que veio

```arvore
istio-1.32.2/
├── bin/
│   └── istioctl     # o comando
├── samples/         # aplicativos de exemplo
│   ├── bookinfo/    # a loja de livros do curso
│   ├── httpbin/     # um serviço que devolve o que recebe
│   ├── curl/        # um pod para fazer chamadas de dentro
│   └── addons/      # Prometheus, Grafana, Kiali e Jaeger
├── manifests/       # os pacotes do Helm
└── tools/           # atalhos do terminal
```

## Coloque no PATH

**PATH** é a lista de pastas em que o terminal procura comandos. Entre na pasta e acrescente a `bin`:

```bash
cd istio-1.32.2
export PATH=$PWD/bin:$PATH
istioctl version --remote=false
```

```text saída
client version: 1.32.2
```

O `export` vale só para este terminal. Para valer sempre, mova o arquivo: `sudo mv bin/istioctl /usr/local/bin/`.

Fique nesta pasta durante o curso: vários comandos citam `samples/...`.

## O cluster serve?

```bash
istioctl experimental precheck
```

```text saída
✔ No issues found when checking the cluster. Istio is safe to install or upgrade!
  To get started, check out https://istio.io/latest/docs/setup/getting-started/.
```

Ele olha a versão do Kubernetes, as suas permissões e restos de outra instalação. A versão 1.32 aceita Kubernetes de **1.33 a 1.37**.

```ramos
O precheck reclamou?
Versão do Kubernetes fora da faixa -> Atualize o cluster ou escolha outra versão do Istio
Falta de permissão -> Use uma conta que administre o cluster
Nenhum problema -> Pode instalar
```

> [!nao] istioctl de uma versão, Istio de outra
>
> O comando de uma versão muito diferente pode instalar ou ler errado. Ao atualizar o Istio, troque também o istioctl, e confira com `istioctl version`, que mostra os dois lados.

> [!atencao] Fixe a versão
>
> Baixe com a versão escrita, ponha a pasta bin no PATH e rode o precheck. Guarde a pasta: os exemplos dela serão usados o curso todo.

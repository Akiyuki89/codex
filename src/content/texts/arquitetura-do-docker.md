Você digita `docker run`, e o container aparece. No meio do caminho, passam **quatro programas**.

```animacao
caminho-do-docker-run
```

## Quem faz o quê

- **CLI (`docker`):** lê o que você digitou e manda um pedido. Não executa containers.
- **Daemon (`dockerd`):** recebe os pedidos. Cuida de redes, volumes, builds e imagens.
- **`containerd`:** cuida da vida dos containers: criar, iniciar, parar.
- **`runc`:** fala com o kernel, cria namespaces e cgroups, inicia o processo e **sai**.
- **shim:** um processo pequeno por container, que fica como pai dele.

Por causa do shim, o container não é filho do `dockerd`. Com a opção `live-restore` ligada, dá até para reiniciar o daemon com os containers no ar.

## Cliente e servidor

O `docker version` mostra as duas metades:

```bash
docker version --format 'cliente {{.Client.Version}}, servidor {{.Server.Version}}'
```

As duas conversam por uma API HTTP. No Linux, ela passa por um arquivo, o **socket** `/var/run/docker.sock`:

```bash
curl --unix-socket /var/run/docker.sock http://localhost/version
```

> [!atencao] Quem alcança o socket manda na máquina
>
> O daemon roda como root. Ter acesso ao `docker.sock` é quase o mesmo que ter a senha de root. Veja em [O docker.sock](/conceitos/docker-sock).

O cliente pode estar em uma máquina e o daemon em outra. É assim que se controla um servidor a partir do notebook, com os [contexts](/conceitos/docker-contexts).

## O padrão OCI

A **Open Container Initiative** definiu três contratos abertos:

- **Imagem:** o formato do pacote, com camadas, configuração e manifesto.
- **Execução:** como transformar esse pacote em um processo isolado.
- **Distribuição:** como enviar e baixar de um registry.

Por isso a imagem que o Docker constrói roda no Podman, no Kubernetes e no ECS. O Kubernetes, aliás, não usa o Docker: fala direto com o `containerd` ou o CRI-O.

## Docker Engine e Docker Desktop

| | Docker Engine | Docker Desktop |
| --- | --- | --- |
| **O que é** | O daemon e a CLI | Um aplicativo com tudo incluído |
| **Onde roda** | Linux | Windows, macOS e Linux |
| **Uso comum** | Servidores e CI | Notebook de quem desenvolve |
| **Licença** | Código aberto | Paga para empresas com mais de 250 pessoas ou US$ 10 milhões de receita anual |

> [!definicao]
>
> Dentro do SonarQube vive um **Elasticsearch**, o programa da busca. Ele lê arquivos grandes como se fossem memória, e cada pedaço conta em um limite do Linux chamado `vm.max_map_count`. Se o limite for baixo, ele **não sobe**.

> [!analogia] As vagas do estacionamento
>
> O restaurante tem mesa para duzentos, e o estacionamento, **trinta vagas**. Na inauguração, o gerente conta as vagas e **não abre a porta**: prefere isso a ter cem pessoas brigando na rua. Não adianta pôr mais mesas. Quem resolve é o **prédio**, aumentando as vagas.

```animacao
vagas-do-estacionamento-sonar
```

## Os números

| Ajuste | Recomendado | O que é |
| --- | --- | --- |
| `vm.max_map_count` | 524288 | Pedaços de arquivo mapeados na memória |
| `fs.file-max` | 131072 | Arquivos abertos na máquina inteira |
| `nofile` | 131072 | Arquivos abertos por processo |
| `nproc` | 8192 | Linhas de execução do usuário |

Veja os seus:

```bash
sysctl vm.max_map_count
docker compose exec sonarqube grep -E 'open files|processes' /proc/self/limits
```

```text saída
vm.max_map_count = 262144
Max processes unlimited unlimited processes 
Max open files 1048576 1048576 files 
```

Aqui a máquina tem 262144, **metade** do recomendado, e o servidor sobe: esse é o mínimo que o Elasticsearch exige. Em um servidor com muitos projetos, use o valor recomendado.

## Ajuste agora, e para sempre

```bash
sudo sysctl -w vm.max_map_count=524288
sudo sysctl -w fs.file-max=131072
```

Isso vale até reiniciar. Para ficar:

```bash
printf 'vm.max_map_count=524288\nfs.file-max=131072\n' |
  sudo tee /etc/sysctl.d/99-sonarqube.conf
sudo sysctl --system
```

Os dois comandos com `sudo` não foram executados aqui: eles mudam a máquina inteira.

## Onde fazer isso

```ramos
Onde o Docker está rodando?
Servidor Linux -> Nele, com os comandos acima
Windows com WSL -> Dentro do WSL, ou em .wslconfig, com kernelCommandLine
Docker Desktop no Mac -> Na máquina virtual dele: costuma vir ajustado
Kubernetes -> Em cada nó, ou com um contêiner de preparação privilegiado
```

O contêiner **divide** o kernel com a máquina. Por isso não existe como ajustar só dentro dele.

## Os limites por processo

Com Docker, peça no Compose:

```yaml compose.yaml
services:
  sonarqube:
    ulimits:
      nofile: { soft: 131072, hard: 131072 }
      nproc: 8192
```

> [!sim] Desligar a conferência
>
> Há uma variável que faz o Elasticsearch pular essas verificações. Ela serve para testes. Em um servidor de verdade, troca uma recusa clara na subida por uma queda estranha às três da tarde.

> [!nao] O sintoma
>
> O erro cita `max virtual memory areas vm.max_map_count [65530] is too low`. Aparece em `es.log`, e não na tela. Se o servidor cai segundos depois de subir, comece por ali: veja [o servidor não sobe](/conceitos/o-servidor-nao-sobe).

> [!atencao] Mais vagas, e não mais mesas
>
> O limite é do prédio. Aumente na máquina, grave no arquivo, e o gerente abre a porta.

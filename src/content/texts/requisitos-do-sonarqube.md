> [!definicao]
>
> O SonarQube não é **um** programa: são três, rodando juntos (as páginas, o processador de relatórios e a busca), mais o banco de dados. Por isso ele pede mais memória do que um site comum.

> [!analogia] A cozinha do restaurante
>
> Um fogão de camping faz um jantar para dois. Um restaurante precisa de espaço para **quatro pessoas trabalharem ao mesmo tempo** sem esbarrar: quem atende, quem cozinha, quem procura na despensa e quem guarda. Apertados, todos ficam lentos, e um deles **desiste e vai embora** no meio do serviço.

```animacao
cozinha-apertada-sonar
```

## Quanto separar

| | Para experimentar | Para um time |
| --- | --- | --- |
| Memória | 4 GB | 8 GB ou mais |
| Processador | 2 núcleos | 4 núcleos |
| Disco | 30 GB | 30 GB, mais o histórico, em SSD |
| Banco | Na mesma máquina | Em outra, ou um serviço gerenciado |

## Quem come a memória

| Parte | Faz o quê | Limite de fábrica |
| --- | --- | --- |
| Web | As páginas e a API | 1 GB |
| Compute Engine | Processa os relatórios | 1,5 GB |
| Elasticsearch | A busca | 512 MB |
| Sistema e folga | Arquivos abertos | O resto |

Isso é o que cada um pode usar de *heap*, a memória dos objetos do Java. O processo inteiro usa mais. No servidor deste curso, com limites menores e um time de uma pessoa:

```text uso de verdade, parado
sonarqube: 2.734GiB / 3GiB
banco: 172.8MiB / 512MiB
```

## O disco

Três coisas crescem: o banco, o índice da busca e os logs. E há um limite **duro**: com menos de 10% livres, a busca interna recusa gravar e o servidor pode nem subir.

```ramos
Onde colocar?
Só para aprender -> Seu computador, com Docker
Time pequeno -> Uma máquina de 8 GB, com o banco junto
Vários times -> Servidor e banco separados, com backup automático
Ninguém quer cuidar disso -> SonarQube Cloud
```

> [!sim] Máquina compartilhada com o CI
>
> O scanner também usa memória e processador. Se a análise roda na mesma máquina do servidor, os dois disputam, e o servidor costuma perder.

> [!nao] Comece pequeno e meça
>
> É comum pedir 32 GB "por garantia". Suba com 8, olhe o uso por um mês e aumente se os ponteiros pedirem. Veja [como monitorar](/conceitos/monitorar-o-servidor-sonarqube).

> [!atencao] Quatro na cozinha
>
> Três programas e um banco precisam de espaço para não esbarrar. Oito gigas, um SSD e folga no disco, e ninguém vai embora no meio do serviço.

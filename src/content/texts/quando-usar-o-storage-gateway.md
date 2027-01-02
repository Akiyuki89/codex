> [!definicao]
>
> O [Storage Gateway](/conceitos/tipos-de-storage-gateway) resolve um problema específico: um sistema **dentro da empresa**, que você não pode alterar, precisa guardar ou ler arquivos que moram na AWS. Fora disso, quase sempre há caminho mais curto.

> [!analogia] As muletas
>
> Depois do gesso, muletas são ótimas: a pessoa vai à cozinha, ao trabalho, sobe um degrau. O médico marca uma data para tirá-las. Quem nunca larga acaba andando pior do que podia. E ninguém compra muletas para quem está com as duas pernas boas.

```animacao
muletas-aws
```

## Três casos em que ele acerta

**O scanner da loja.** Um aparelho de 2014 grava notas fiscais numa pasta de rede, e só sabe fazer isso. O gateway mostra uma pasta; por trás, cada nota vira um objeto no S3, e uma [Lambda](/conceitos/replicacao-e-eventos-do-s3) lê o conteúdo.

**A fita que ninguém quer trocar.** O programa de backup custou caro e só conhece fitas. O Tape Gateway finge ser a fiteira, e as caixas de fita guardadas no cofre do banco deixam de existir.

**O servidor de arquivos cheio.** Dez anos de projetos, e 5% em uso. Com o cache local, a equipe abre o que é recente na velocidade de sempre, e o resto mora no S3.

## Três casos em que ele atrapalha

| Situação | O que fazer no lugar |
| --- | --- |
| Levar 20 TB uma vez, e desligar o servidor antigo | [DataSync](/conceitos/copiar-arquivos-em-grande-volume-com-datasync) |
| Os servidores que usam a pasta já estão no EC2 | EFS, FSx ou [S3 Files](/conceitos/s3-files-o-bucket-como-pasta-de-rede) |
| O programa é seu, e pode ser mudado | [Enviar direto ao S3](/conceitos/entregar-arquivos-direto-no-s3) |
| Vários escritórios **editando** os mesmos arquivos | Serviço de documentos em nuvem. Gateway não trava arquivo entre locais |
| Banco de dados sobre a pasta | Nunca |

## A decisão

```ramos
Quem grava o arquivo?
Um programa meu -> Troque a gravação pelo SDK do S3
Um sistema fechado, na empresa, em pasta -> S3 File Gateway
Um sistema fechado, na empresa, e só preciso de uma cópia por dia -> DataSync agendado, sem gateway
Um parceiro de fora -> Transfer Family, ou link de envio
Pessoas, arrastando arquivos -> Pasta do gateway, ou um serviço de documentos
```

A terceira linha é a mais esquecida. Se a cópia pode atrasar algumas horas, o DataSync faz com menos peças: o arquivo fica onde está, e a madrugada leva.

## Uma conta antes de instalar

O gateway é uma máquina com trabalho. Para o servidor de arquivos da quitanda, com 2 TB, dos quais 150 GB em uso, e 100 GB gravados por mês:

```py comparar.py
s3 = 2000 * 0.0405                  # US$ por GB-mês em São Paulo
saida = max(0, 60 - 100) * 0.15     # 60 GB lidos de volta: dentro dos 100 GB livres
gravacao = 0                        # 100 GB por mês: dentro do incluído por conta
horas_de_cuidado = 2
print(f"gateway: S3 {s3:.0f} + saída {saida:.0f} + gravação {gravacao} = US$ {s3 + saida + gravacao:.0f} por mês")
print(f"         e mais {horas_de_cuidado} horas de alguém, a máquina e o disco de cache de 300 GB")

ia = 1850 * 0.0221 + 150 * 0.0405
print(f"com o que não se usa em classe mais barata: US$ {ia:.0f} por mês")
```

```bash
python3 comparar.py
```

```text saída
gateway: S3 81 + saída 0 + gravação 0 = US$ 81 por mês
         e mais 2 horas de alguém, a máquina e o disco de cache de 300 GB
com o que não se usa em classe mais barata: US$ 47 por mês
```

A classe mais barata da conta é a Standard-IA, a US$ 0,0221 por GB-mês em São Paulo, em 1º de janeiro de 2027. Ela cobra por GB lido, e está explicada em [classes de armazenamento](/conceitos/classes-de-armazenamento-e-ciclo-de-vida-no-s3). Uma regra de ciclo de vida no bucket cuida da troca, sem o gateway saber.

## Antes de pôr no ar

**Uma semana de teste honesto**

```fluxo
Instalar com um cache do tamanho de uns 20% dos dados
Ligar **uma** equipe, com uma pasta só
Medir CacheHitPercent e CachePercentDirty
Desligar a internet por dez minutos | o que para de funcionar?
Abrir a pasta com mais arquivos | a listagem demora quanto?
Só então, as outras equipes
```

Pastas com dezenas de milhares de arquivos num nível só são lentas de abrir. Reorganize por ano e mês **antes**.

## O plano para sair dele

Escreva no dia da instalação: o que precisa acontecer para esta máquina ser desligada? "Trocar o scanner", "o sistema novo grava direto". Com os arquivos já no S3, um por objeto, sair do S3 File Gateway não exige migrar nada: os objetos continuam legíveis.

No Volume e no Tape Gateway, não. O conteúdo está num formato que só eles entendem, e é preciso restaurar.

> [!nao] Cópia pronta de segurança
>
> Com versionamento no bucket, um arquivo apagado ou sequestrado na pasta pode ser recuperado. Ligue no primeiro dia, com uma regra que apague versões antigas depois de um prazo.

> [!atencao] Não é alta disponibilidade
>
> Um gateway é **uma** máquina. Se ela para, a pasta some para todos. No VMware há um modo de religar sozinho em outro servidor. Sem isso, tenha escrito quanto tempo a loja aguenta sem a pasta.

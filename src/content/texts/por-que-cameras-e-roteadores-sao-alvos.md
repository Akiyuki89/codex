> [!definicao]
>
> **IoT** (*Internet of Things*, internet das coisas) é o nome dado a objetos comuns que ganharam um computador e uma rede: câmera, roteador, lâmpada, fechadura, impressora, TV, bebedouro. **Botnet** é um conjunto de aparelhos invadidos que obedecem à mesma pessoa.

> [!analogia] O cortador de grama do vizinho
>
> Ele dorme no quintal, sem cadeado, e o vizinho só o usa aos sábados. Alguém pode pegá-lo toda madrugada, cortar a grama da cidade inteira e devolver antes do sol. No sábado ele liga, funciona, e o dono só comenta que anda gastando gasolina.

```animacao
cortador-de-grama
```

## O que há dentro da câmera

Processador, memória, um Linux pequeno, um servidor de páginas para a configuração e, às vezes, uma porta de manutenção que o manual não cita. Ou seja, tudo o que um servidor tem. O que falta é quem cuide:

| | Servidor do portal | Câmera do portão |
| --- | --- | --- |
| Quem instalou | Eva | o eletricista |
| Senha | no cofre | a do manual |
| Atualização | toda semana | nunca |
| Registro (*log*) | guardado fora | some ao desligar |
| Se for invadido | alarme | nada muda na imagem |

## Para que alguém quer uma câmera de escola

Quase nunca é para ver a escola. Os programas que invadem essas coisas são automáticos e não sabem de quem é o aparelho.

| Uso | O que acontece | O que o dono nota |
| --- | --- | --- |
| **Derrubar sites** | milhares de aparelhos pedem ao mesmo tempo (DDoS) | internet lenta às vezes |
| **Esconder origem** | o tráfego de outra pessoa sai pela sua internet | reclamação do provedor |
| **Entrar na rede** | da câmera, alcançam o computador ao lado | nada, até ser tarde |
| **Espiar** | veem ou vendem a imagem | nada |

O tamanho disso assusta. Em março de 2026, uma operação internacional tomou os servidores que comandavam as botnets Aisuru e Kimwolf. A Akamai, que participou, estimou entre 1 e 4 milhões de aparelhos e ataques acima de 30 terabits por segundo. Aparelhos comuns, em casas comuns, com donos que não sabiam.

## Por que é tão fácil

A falha quase nunca é genial. São sempre as mesmas:

- **senha de fábrica**, igual em todos os aparelhos daquele modelo e publicada no manual;
- **página de configuração aberta para a internet**, porque alguém queria “ver de casa”;
- **falha antiga sem correção**, já que o fabricante parou de atualizar;
- **aparelho que já vem contaminado**, comum em TV box sem homologação. A Anatel publicou um alerta sobre isso (o caso *BadBox 2.0*).

## A lista da escola

Ninguém protege o que não sabe que tem. Eva passou uma tarde andando com uma prancheta:

```text coisas.csv
coisa,local,senha_de_fabrica,ultima_atualizacao,aberta_na_internet,suporte_ate
camera-portao,entrada,sim,2021-03,sim,2023-12
camera-patio,patio,sim,2021-03,nao,2023-12
roteador-biblioteca,biblioteca,nao,2026-10,nao,2028-06
impressora-secretaria,secretaria,sim,2022-08,nao,2027-01
tv-auditorio,auditorio,nao,2025-02,nao,2027-09
fechadura-laboratorio,laboratorio,nao,2026-11,nao,2029-03
```

E deu pontos, para saber por onde começar:

```py ordem.py
import csv

HOJE = "2026-12"
linhas = []
for c in csv.DictReader(open("coisas.csv")):
    motivos = []
    if c["aberta_na_internet"] == "sim":
        motivos.append((5, "aberta na internet"))
    if c["senha_de_fabrica"] == "sim":
        motivos.append((4, "senha de fábrica"))
    if c["suporte_ate"] < HOJE:
        motivos.append((3, "fabricante abandonou"))
    if c["ultima_atualizacao"] < "2026-01":
        motivos.append((1, "sem atualizar há mais de um ano"))
    linhas.append((sum(p for p, _ in motivos), c["coisa"], ", ".join(m for _, m in motivos) or "em dia"))

for pontos, coisa, motivo in sorted(linhas, reverse=True):
    print(f"{pontos:>3}  {coisa:<23}{motivo}")
```

O resultado:

```text saída
 13  camera-portao          aberta na internet, senha de fábrica, fabricante abandonou, sem atualizar há mais de um ano
  8  camera-patio           senha de fábrica, fabricante abandonou, sem atualizar há mais de um ano
  5  impressora-secretaria  senha de fábrica, sem atualizar há mais de um ano
  1  tv-auditorio           sem atualizar há mais de um ano
  0  roteador-biblioteca    em dia
  0  fechadura-laboratorio  em dia
```

Os pesos são uma escolha dela, e não uma norma. O importante é a ordem fazer sentido: a do portão vem primeiro porque qualquer pessoa do planeta alcança a página dela.

## O que resolve

- [ ] **Listar** tudo o que tem rede, com local e responsável.
- [ ] **Trocar a senha de fábrica** por uma diferente em cada aparelho, guardada no cofre.
- [ ] **Fechar a porta para a internet**: no roteador, apagar os redirecionamentos de porta e desligar o UPnP (recurso que deixa o próprio aparelho abrir portas sozinho).
- [ ] **Ver de fora só por VPN** ou pelo serviço do fabricante com segundo fator.
- [ ] **Atualizar**, e ligar a atualização automática onde houver.
- [ ] **Separar em outra rede**, que é o assunto [deste artigo](/conceitos/uma-rede-separada-para-as-coisas).
- [ ] **Aposentar** o que o fabricante abandonou.

E antes de comprar o próximo, três perguntas ao vendedor: *até quando recebe atualização? a senha é única por aparelho? tem selo da Anatel?* O Ato 77/2021 da Anatel traz requisitos de segurança para equipamentos de telecomunicações, entre eles não sair de fábrica com senha fraca ou igual para todos. A norma europeia ETSI EN 303 645 abre com a mesma ideia: nada de senha universal.

## Como perceber que já aconteceu

Olhando a **rede**, porque o aparelho não conta. Uma câmera fala com o gravador e com o relógio da internet. Se ela começa a conversar com centenas de endereços, ou manda muito mais dados de madrugada, algo mudou.

A saída costuma ser: tirar da tomada, restaurar o padrão de fábrica, atualizar **antes** de religar na rede e trocar a senha. Muitos desses programas vivem só na memória e somem ao desligar, mas voltam em minutos se a porta continuar aberta.

> [!nao] Procure os seus, não os dos outros
>
> Existem buscadores que listam aparelhos expostos na internet. Consulte apenas o endereço da sua organização. Abrir a câmera alheia, mesmo com a senha do manual, é invasão.

> [!atencao] Comece pela do portão
>
> Se só houver uma hora, gaste-a no que está aberto para a internet. É o que todo programa automático encontra primeiro.

## Fontes

- [Akamai: operação contra Aisuru e Kimwolf, março de 2026](https://www.akamai.com/blog/security-research/2026/mar/akamai-helps-disrupt-worlds-largest-iot-botnets)
- [Teletime: Ato 77/2021 da Anatel](https://teletime.com.br/11/01/2021/anatel-edita-ato-para-seguranca-cibernetica-de-equipamentos/)
- [OWASP Internet of Things](https://owasp.org/www-project-internet-of-things/)

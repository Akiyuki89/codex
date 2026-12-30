> [!definicao]
>
> Este é o roteiro para os primeiros minutos e as horas seguintes de uma infecção. Vale para uma pessoa em casa e para a escola, com uma diferença: na escola, **avise o responsável antes de mexer**.

> [!analogia] O óleo pegando fogo na frigideira
>
> O impulso é jogar água, e a água espalha o fogo. O certo é sem graça: desligar o gás, pôr a tampa, afastar as pessoas. Depois que apagou, aí sim se olha a panela, a parede e por que o óleo passou do ponto.

```animacao
oleo-na-frigideira
```

## Nos primeiros dez minutos

1. **Tire da rede.** Cabo fora, Wi-Fi desligado. Celular: modo avião.
2. **Não desligue**, se for da escola ou se houver bilhete de resgate. A memória guarda pistas, e às vezes a chave.
3. **Fotografe a tela** com outro aparelho.
4. **Avise.** Na escola, o contato combinado. Em casa, quem usa a mesma rede.
5. **Anote** a hora e o que você fez antes: arquivo aberto, site, programa.

O que **não** fazer: apagar o e-mail, rodar cinco limpadores diferentes, conectar o HD de cópias “para salvar logo”. Este último já destruiu muita cópia boa.

## Na primeira hora: as contas

De um aparelho **que não é o infectado**:

- [ ] **E-mail**: encerrar todas as sessões, trocar a senha, rever regras de encaminhamento e aplicativos ligados.
- [ ] **Banco**: ligar pelo número do cartão, se houve qualquer acesso naquele computador.
- [ ] **Gerenciador de senhas**: trocar a senha mestra e as mais importantes.
- [ ] **Mensageiro e redes**: sair de todos os aparelhos.
- [ ] **Trabalho**: chaves de acesso, tokens, chaves de SSH que estavam na máquina.

A ordem parece invertida e não é. A máquina pode esperar um dia desligada da rede. Uma [sessão copiada](/conceitos/spyware-keylogger-e-infostealer) está sendo usada agora.

## Limpar ou reinstalar?

| Situação | Caminho |
| --- | --- |
| *adware*, extensão | remover e redefinir o navegador |
| detectado e **bloqueado** antes de rodar | verificação completa, e observar |
| rodou, e não se sabe o que fez | **reinstalar** |
| administrador, *rootkit*, *ransomware* | **reinstalar**, e rever a rede |
| servidor | **recriar** de fonte confiável |

Limpar é apostar que você achou **tudo**. Reinstalar leva uma tarde e tira a dúvida.

Para reinstalar com segurança:

1. crie a mídia em **outra** máquina, do site oficial;
2. salve só **documentos e fotos**, nada de programas;
3. **apague o disco**, em vez de instalar por cima;
4. atualize tudo antes de usar;
5. examine os documentos salvos antes de copiá-los de volta;
6. use as senhas **novas**.

## Quanto custa esperar?

A escola anotou o caso da secretaria, para ver onde o tempo foi:

```text caso.txt
10:41 anexo aberto
10:44 janela estranha percebida
11:32 responsável avisado
11:36 máquina fora da rede
11:50 sessões do e-mail encerradas
15:10 máquina reinstalada
```

```py tempos.py
from datetime import datetime

ev = [(datetime.strptime(l[:5], "%H:%M"), l[6:].strip()) for l in open("caso.txt")]
for (a, _), (b, nome) in zip(ev, ev[1:]):
    m = int((b - a).total_seconds() // 60)
    print(f"{m:>4} min até: {nome}")
```

O resultado:

```text saída
   3 min até: janela estranha percebida
  48 min até: responsável avisado
   4 min até: máquina fora da rede
  14 min até: sessões do e-mail encerradas
 200 min até: máquina reinstalada
```

O maior intervalo **que dava para evitar** não foi técnico. Foram 48 minutos entre notar e avisar. Lia achou que ia atrapalhar. Uma frase no treino seguinte vale mais do que um programa novo: *avise antes de ter certeza*.

## Antes de religar

- [ ] Por onde entrou? Anexo, programa, falha?
- [ ] Mais alguém recebeu ou abriu a mesma coisa?
- [ ] A porta foi fechada?
- [ ] Os [indicadores](/conceitos/indicadores-ip-dominio-e-hash) foram procurados nas outras máquinas?
- [ ] Havia dado pessoal ao alcance? A [comunicação à ANPD](/conceitos/comunicar-a-anpd) tem prazo de **três dias úteis**.

## Nas duas semanas seguintes

Observe as contas e a máquina. Avisos de acesso, compras, mensagens que você não escreveu. Muitos roubos são usados dias depois, quando a pessoa já esqueceu.

E conte o que aconteceu, sem apontar o dedo. O caso de uma pessoa protege as outras quarenta.

> [!nao] Caso fictício
>
> Os horários foram inventados para mostrar a conta. Na escola, o plano de resposta a incidentes vale mais do que esta página.

> [!atencao] Cole na parede
>
> Cinco linhas: **tire da rede, não desligue, fotografe, avise, espere.** Com o telefone de quem atende embaixo. Ninguém lê um manual com a tela piscando.

## Fontes

- [CERT.br: cartilha](https://cartilha.cert.br/)
- [NIST SP 800-61r3](https://csrc.nist.gov/pubs/sp/800/61/r3/final)

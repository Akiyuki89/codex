> [!definicao]
>
> **Nuvem** é alugar computadores, discos e redes que ficam no prédio de outra empresa, **pela internet** e **pagando pelo uso**. Não há nada de gasoso: são galpões cheios de máquinas, com gerador, ar-condicionado e vigia.

> [!analogia] A cozinha alugada
>
> A Jandira quer vender geleia. Ela pode **montar uma cozinha**: obra, fogão industrial, alvará, três meses e muito dinheiro. Ou pode **alugar por hora** uma cozinha pronta: chega às 8, usa o fogão, paga quatro horas e vai embora. Se a geleia não vender, ela perdeu uma manhã, e não uma reforma.

```animacao
cozinha-alugada-aws
```

## Cinco características

Alugar servidor já existia. O que fez isso virar "nuvem" foram cinco coisas juntas:

| Característica | Na prática |
|---|---|
| Você se serve sozinho | uma máquina nova sai com um comando, sem falar com vendedor |
| Chega pela internet | de qualquer lugar, por site, terminal ou programa |
| É dividida entre muitos clientes | você usa um pedaço de máquinas enormes, separado dos outros |
| Estica e encolhe | 2 máquinas às 6 da manhã, 40 ao meio-dia |
| É medida | cada segundo e cada gigabyte entram na conta |

## O que acontece quando você pede

**De um comando a um servidor**

```fluxo
Você pede | 2 processadores e 4 GB, em São Paulo
A AWS confere | quem é você, e se pode
Acha um lugar | uma máquina física com espaço livre
Liga a sua fatia | isolada das outras
Entrega o endereço | menos de um minuto depois
O relógio começa | cobrança por segundo
```

Ninguém foi até uma prateleira. É um programa falando com outro, e por isso **o seu código também pode pedir**. Um sistema que percebe a fila crescer e liga mais máquinas sozinho é feito disso.

## O que melhora

- **Tempo**: o que levava meses de compra leva minutos.
- **Erro barato**: testou, não gostou, apagou. Custou centavos.
- **Mundo**: abrir em Frankfurt é trocar uma palavra no comando.
- **Peças prontas**: banco, fila, e-mail e inteligência artificial sem instalar nada.

## O que não melhora sozinho

- Um programa lento continua lento, e agora a lentidão **aparece na conta**.
- A segurança dos seus dados [continua sua](/conceitos/o-que-a-aws-cuida-e-o-que-voce-cuida).
- Cair também acontece: os [grandes apagões da AWS](/conceitos/a-queda-da-us-east-1-em-outubro-de-2025-na-aws) saíram no jornal.

Se o assunto é novo para você, a página [o que é computação em nuvem](/conceitos/o-que-e-computacao-em-nuvem) explica a ideia sem falar de nenhum fornecedor.

> [!atencao] "Na nuvem é mais barato"
>
> Às vezes. Um computador ligado o ano inteiro, sempre com o mesmo trabalho, pode sair **mais caro** alugado que comprado. A economia aparece quando o uso varia ou quando você deixa de pagar alguém para cuidar das máquinas. Veja [quando a nuvem não compensa](/conceitos/quando-a-nuvem-nao-compensa-na-aws).

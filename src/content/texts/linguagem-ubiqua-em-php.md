> [!definicao]
>
> **Linguagem ubíqua** é um vocabulário único, usado por quem entende do negócio e por quem programa. *Ubíquo* quer dizer “presente em todo lugar”: na conversa, na tela, no nome da classe. É a base do **DDD**, *domain-driven design*, um jeito de projetar que começa pelo assunto.

> [!analogia] O nome das ruas
>
> O carteiro novo recebeu um mapa com “via 12” e “via 13”. Os moradores dizem “rua da igreja”. Toda entrega exige uma tradução, e um dia ele traduz errado. Bastava escrever no mapa o nome que **todo mundo** já usa.

```animacao
nome-das-ruas-php
```

## A tradução escondida

O Nino diz: “quando a encomenda **sai para entrega**, não dá mais para mudar”. No código:

```php
if ($order->status === 3 && $order->flag_edit === 0) {
```

Quem lê precisa saber que 3 é “saiu para entrega”. Quem escreveu sabia. O próximo vai perguntar, ou adivinhar.

## Com as palavras dele

```php encomenda.php
<?php

enum Etapa: string
{
    case Aberta = 'aberta';
    case EmMontagem = 'em montagem';
    case SaiuParaEntrega = 'saiu para entrega';
}

final class Encomenda
{
    private(set) Etapa $etapa = Etapa::Aberta;
    private(set) string $cartao = '';

    public function escreverCartao(string $texto): void
    {
        if ($this->etapa === Etapa::SaiuParaEntrega) {
            throw new DomainException('A encomenda já saiu para entrega.');
        }

        $this->cartao = $texto;
    }

    public function montar(): void
    {
        $this->etapa = Etapa::EmMontagem;
    }

    public function despachar(): void
    {
        $this->etapa = Etapa::SaiuParaEntrega;
    }
}

$encomenda = new Encomenda();
$encomenda->escreverCartao('Feliz dia das mães!');
$encomenda->montar();
$encomenda->despachar();

try {
    $encomenda->escreverCartao('Com amor, Marta');
} catch (DomainException $e) {
    echo $e->getMessage(), "\n";
}
```

Rodando com `php encomenda.php`:

```text saída
A encomenda já saiu para entrega.
```

Leia as três últimas chamadas para o Nino. Ele confirma, ou corrige: “montar vem depois do pagamento”. O código virou assunto de conversa.

## Como descobrir as palavras

- Peça que ele conte um dia de trabalho. Anote os **substantivos** e os **verbos**.
- Olhe os papéis dele: a comanda, o caderno, o quadro na parede.
- Repita com as suas palavras e deixe que ele corrija.
- Pergunte pelos casos ruins: “e se a cliente não estiver em casa?” É ali que aparecem os termos que faltam.

Desconfie quando ele usa uma palavra e você escreve outra. “Cliente” virou `User`. “Encomenda” virou `Order`. Cada troca é uma tradução a mais, para sempre.

## O glossário

Um arquivo ao lado do código, revisto junto com ele:

| Palavra | Quer dizer | Não confundir com |
| --- | --- | --- |
| Encomenda | O que a cliente pediu, com dia marcado | Venda de balcão |
| Maço | 12 flores da mesma espécie | Buquê |
| Buquê | Flores montadas, com papel e laço | Arranjo, que vai em vaso |
| Quebra | Flor que estragou antes de vender | Devolução |

Quatro linhas que evitam uma tarde de confusão. Se uma palavra muda no glossário, renomeie a classe no mesmo dia. O editor faz isso em segundos.

## Em português ou em inglês?

Se o negócio fala português, os **termos do negócio** em português evitam uma tradução. O resto do código pode ficar em inglês, junto com o do framework: `EncomendaController`, `EncomendaRepository`. O que não funciona é metade do time escrever `Order` e a outra metade `Encomenda`.

Escolha um, escreva a escolha e siga. Em um time com pessoas de vários países, inglês é a língua comum, e o glossário passa a ter a tradução oficial.

## A palavra com dois sentidos

“Pedido”, para o balcão, é o que a cliente quer. Para o Téo, que compra no atacado, é o que **a loja** encomendou ao fornecedor. Os dois estão certos.

Não force uma palavra só, nem crie `PedidoGenerico`. Quando o sentido muda conforme quem fala, você achou uma fronteira. É o assunto do próximo artigo.

## O que fica

- [ ] Os nomes das classes aparecem na conversa com o negócio.
- [ ] Não há número mágico no lugar de uma etapa.
- [ ] O glossário existe e cabe em uma tela.
- [ ] Os métodos são verbos da loja, e não `update`.

> [!nao] E se o negócio usa um termo ruim?
>
> Use mesmo assim. “Boleta” pode ser feio, mas é o que está na parede. Se o termo confunde **eles**, proponha outro e mude nos dois lugares juntos.

> [!atencao] Lembre assim
>
> Escreva no mapa o nome que os moradores usam.

> [!definicao]
>
> **GET** e **POST** são os dois jeitos mais comuns de o navegador falar com o servidor. GET **pede** alguma coisa. POST **envia** algo que vai mudar alguma coisa.

> [!analogia] Perguntar e encomendar
>
> “Quanto custa a rosa?” Você pode perguntar dez vezes, e nada acontece. “**Quero** doze rosas.” Se disser dez vezes, saem cento e vinte. A primeira é uma pergunta, e a segunda, uma encomenda. Ninguém deveria conseguir encomendar sem querer só por **olhar** a vitrine.

```animacao
perguntar-e-encomendar-php
```

## Lado a lado

```php pedido.php
<?php

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $flor = $_POST['flor'] ?? '';
    echo 'Encomendado: ', htmlspecialchars($flor), "\n";
} else {
    $flor = $_GET['flor'] ?? 'rosa';
    echo 'Preço de ', htmlspecialchars($flor), ": R$ 5\n";
}
```

```bash
curl 'http://localhost:8000/pedido.php?flor=cravo'
curl -d 'flor=cravo' http://localhost:8000/pedido.php
```

```text saída
Preço de cravo: R$ 5
Encomendado: cravo
```

O mesmo arquivo respondeu de dois jeitos. O `-d` do `curl` manda por POST.

| | GET | POST |
| --- | --- | --- |
| Os dados vão | No endereço, depois do `?` | No corpo, fora da vista |
| Dá para salvar nos favoritos | Sim | Não |
| Fica no histórico e nos registros | **Sim** | Não |
| Recarregar a página | Tranquilo | O navegador pergunta antes |
| Use para | Buscar, filtrar, paginar | Cadastrar, pagar, apagar |

## Vários dados no endereço

`?flor=rosa&quantidade=12`: o `&` separa um do outro. Não monte isso na mão, porque um espaço ou um acento quebra. Existe uma função:

```php monta.php
<?php

echo '/busca.php?' . http_build_query(['flor' => 'copo de leite', 'cor' => 'não sei', 'pagina' => 2]), "\n";
```

Rodando com `php monta.php`:

```text saída
/busca.php?flor=copo+de+leite&cor=n%C3%A3o+sei&pagina=2
```

## O link que apaga

```html
<a href="/apagar.php?id=42">Apagar</a>
```

Parece prático. Só que os navegadores e os buscadores **abrem links sozinhos**, para adiantar. Um robô que visite todos os links da página apaga todos os pedidos, sem maldade nenhuma. Tudo que **muda** algo vai em um formulário com `method="post"`.

## Dado que não veio

`$_POST['flor']` sem conferir dá um aviso se o campo faltar. Por isso o `?? ''`.

E tudo chega como **texto**: `'12'`, e não `12`. Há até quem mande um array no lugar de um texto, escrevendo `?flor[]=x`. O artigo sobre [validação](/conceitos/validar-e-filtrar-em-php) trata disso.

- [ ] O que muda dados usa POST
- [ ] Nenhuma senha vai no endereço

> [!nao] Existem outros
>
> PUT, PATCH e DELETE são usados em APIs. O formulário HTML só sabe fazer GET e POST, e os frameworks dão um jeitinho com um campo escondido chamado `_method`.

> [!atencao] “POST é seguro porque não aparece”
>
> Ele só não aparece **na barra**. Sem HTTPS, quem estiver na mesma rede lê os dois. E qualquer pessoa monta um POST com o `curl`, como você acabou de fazer.

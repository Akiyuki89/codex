> [!definicao]
>
> O **servidor embutido** é um pequeno servidor web que já vem dentro do PHP. Serve para ver o seu site no navegador enquanto você programa.

> [!analogia] O balcão de treino
>
> Quem começa na floricultura não atende logo a rua. Há um **balcão de treino** nos fundos: mesma tesoura, mesmo papel, e um cliente de mentira. Erra-se à vontade. Ninguém reclama da demora. Só não se abre aquele balcão no Dia das Mães: ele não foi feito para fila.

```animacao
balcao-de-treino-php
```

## Abra o seu primeiro site

Crie uma pasta `floricultura`. Dentro dela, um arquivo `index.php`:

```php index.php
<!DOCTYPE html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>Floricultura do Nino</title>
<h1>Floricultura do Nino</h1>
<p>Flores de hoje: <?php echo 'girassol e lírio'; ?>.</p>
</html>
```

No terminal, **dentro da pasta**:

```bash
php -S localhost:8000
```

Abra `http://localhost:8000` no navegador. É o seu site. Para desligar, volte ao terminal e aperte Ctrl + C.

| Parte | Quer dizer |
| --- | --- |
| `-S` | Servidor, com S **maiúsculo** |
| `localhost` | “Este computador aqui” |
| `8000` | A porta: qual das entradas usar |

## O que o terminal conta

A cada página aberta, uma linha:

```text saída
[::1]:48710 [200]: GET /
[::1]:48718 [200]: GET /rosas.jpg
```

O número entre colchetes é a resposta: **200** quer dizer “deu certo”; **404**, “não existe”.

Mas espere: não há nenhuma `rosas.jpg` na pasta. Por que 200? Porque, quando não acha o arquivo, este servidor entrega o `index.php` no lugar. É de propósito, e muitos sistemas contam com isso. Se uma foto não aparece e o terminal diz 200, desconfie do **nome** da foto.

Um erro do seu PHP também aparece ali. Deixe esse terminal à vista.

## Mudou, recarregou

Edite o texto, salve e recarregue a página. Não há nada para compilar ou reiniciar. É por isso que o PHP é tão gostoso de aprender.

Se a página **não mudar**, confira: salvou? Está editando o arquivo da pasta certa?

## A pasta pública

Em um projeto de verdade, só uma parte pode ser vista de fora:

```arvore
floricultura/
├── public/
│   └── index.php  # a única porta
├── src/  # o código
└── segredos.txt  # ninguém de fora pode ver
```

```bash
php -S localhost:8000 -t public
```

Com `-t public`, o servidor só enxerga o que está em `public`. Sem ele, qualquer pessoa abriria `localhost:8000/segredos.txt`.

## Problemas comuns

| Apareceu | Motivo |
| --- | --- |
| `Address already in use` | A porta 8000 está ocupada: use 8001 |
| `Not Found` em tudo | A pasta não tem `index.php`: você abriu o servidor no lugar errado |
| O navegador **baixa** o arquivo, ou mostra o código | Abriu com dois cliques. Use o endereço `http://localhost...` |

- [ ] Abri a página pelo endereço, e não pelo arquivo
- [ ] Achei a linha do meu pedido no terminal

> [!nao] Ver no celular
>
> `php -S 0.0.0.0:8000` aceita pedidos da sua rede. No celular, abra o IP do computador. Faça isso em casa, e não no Wi-Fi do café.

> [!atencao] Usar para publicar
>
> A própria documentação avisa: ele não foi feito para a internet. Atende um pedido de cada vez, e não tem as proteções de um servidor de verdade.

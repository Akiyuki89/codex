> [!definicao]
>
> A cada página aberta, o servidor **liga** o programa PHP, ele escreve a resposta e **acaba**. O pedido seguinte começa de novo, sem lembrar do anterior.

> [!analogia] O atendente sem memória
>
> Imagine um balcão com um atendente muito rápido e **sem memória nenhuma**. Você pede, ele monta, entrega e esquece. Volta um minuto depois, e ele diz “bom dia, em que posso ajudar?”. Parece ruim, mas tem uma vantagem: ele nunca mistura o seu pedido com o do outro. O que precisa ser lembrado fica no **caderno** do balcão.

```animacao
atendente-sem-memoria-php
```

## O passo a passo

**Do clique à página**

```fluxo
Você digita o endereço
O navegador manda um pedido ao servidor
O servidor web vê que é um arquivo PHP
O PHP executa o arquivo, de cima para baixo
O que ele escrever vira a resposta
O programa termina e a memória é liberada
O navegador desenha a página
```

O **servidor web** é o programa que atende a porta. Os mais comuns são o Nginx e o Apache. Ele não sabe PHP: passa o trabalho adiante.

## O que chega ao navegador

Este é o arquivo no servidor:

```php vitrine.php
<h1>Floricultura do Nino</h1>
<?php
$hora = 9;
if ($hora < 12) {
    echo "<p>Bom dia! Chegaram girassóis.</p>\n";
} else {
    echo "<p>Boa tarde! Ainda temos rosas.</p>\n";
}
```

E isto é o que sai dele, e que o navegador recebe:

```text saída
<h1>Floricultura do Nino</h1>
<p>Bom dia! Chegaram girassóis.</p>
```

O `if`, a variável, o `echo`: nada disso viaja. Vai só o **resultado**. É por isso que uma senha escrita no PHP não aparece no “ver código-fonte” do navegador. Mesmo assim, senha não deve ficar no código, e veremos onde ela mora.

## Começar do zero, sempre

Este programa conta visitas. Ou tenta:

```php visitas.php
<?php
$visitas = 0;
$visitas = $visitas + 1;
echo "Você é o visitante número $visitas\n";
```

Rodando com `php visitas.php`:

```text saída
Você é o visitante número 1
Você é o visitante número 1
Você é o visitante número 1
```

Três vezes, e sempre o número 1. A variável nasceu e morreu em cada execução. Para lembrar, é preciso guardar **fora** do programa:

```php contador.php
<?php
$arquivo = 'visitas.txt';
$visitas = is_file($arquivo) ? (int) file_get_contents($arquivo) : 0;
$visitas = $visitas + 1;
file_put_contents($arquivo, $visitas);
echo "Você é o visitante número $visitas\n";
```

Rodando com `php contador.php`:

```text saída
Você é o visitante número 10
Você é o visitante número 11
Você é o visitante número 12
```

Agora funciona, porque o número ficou em um arquivo. Em sistemas de verdade, esse lugar costuma ser um banco de dados.

## O lado bom de esquecer

- Um erro em uma página **não derruba** as outras
- Não sobra lixo na memória de um dia para o outro
- Trocar o arquivo já vale no próximo pedido, sem reiniciar nada

O preço é montar tudo de novo a cada vez. Há jeitos de não pagar esse preço, e eles aparecem no módulo “Por dentro do PHP”.

- [ ] Explico por que a variável voltou a ser 1
- [ ] Sei o que vai para o navegador e o que fica

> [!nao] E se duas pessoas entrarem juntas?
>
> Cada pedido ganha a **sua** execução, com as suas variáveis. O contador acima, porém, pode errar se as duas gravarem o arquivo ao mesmo tempo. Bancos de dados existem também para isso.

> [!atencao] Procurar o PHP no navegador
>
> Se você abriu a página e viu o código `<?php` na tela, o servidor não está executando o PHP. Ele está só mostrando o arquivo.

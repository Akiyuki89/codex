> [!definicao]
>
> Uma **extensão** acrescenta funções e classes ao PHP. É escrita em **C**, uma linguagem compilada, e vira um arquivo `.so` (no Windows, `.dll`) que o PHP carrega ao ligar. `mbstring`, `pdo_pgsql` e `redis` são extensões.

> [!analogia] A chave feita no torno
>
> A loja vende centenas de chaves de fenda. Um dia aparece um parafuso que nenhuma serve, e o torneiro **fabrica uma sob medida**. Fica perfeita, custa caro, e um corte errado machuca a mão. Antes de ligar o torno, vale procurar de novo na prateleira.

```animacao
chave-no-torno-php
```

## O que vamos criar

Uma função que transforma centavos em reais:

```php
echo em_reais(184300);   // R$ 1843,00
```

São dois arquivos: a receita de compilação e o código.

```text config.m4
PHP_ARG_ENABLE([loja], [ligar a extensao loja], [--enable-loja])

if test "$PHP_LOJA" != "no"; then
  PHP_NEW_EXTENSION(loja, loja.c, $ext_shared)
fi
```

```c loja.c
#ifdef HAVE_CONFIG_H
# include "config.h"
#endif

#include "php.h"

/* function em_reais(int $centavos): string */
ZEND_BEGIN_ARG_WITH_RETURN_TYPE_INFO_EX(arginfo_em_reais, 0, 1, IS_STRING, 0)
    ZEND_ARG_TYPE_INFO(0, centavos, IS_LONG, 0)
ZEND_END_ARG_INFO()

PHP_FUNCTION(em_reais)
{
    zend_long centavos;

    ZEND_PARSE_PARAMETERS_START(1, 1)
        Z_PARAM_LONG(centavos)
    ZEND_PARSE_PARAMETERS_END();

    if (centavos < 0) {
        zend_argument_value_error(1, "must be zero or greater");
        RETURN_THROWS();
    }

    RETURN_STR(strpprintf(0, "R$ " ZEND_LONG_FMT ",%02d",
        centavos / 100, (int) (centavos % 100)));
}

static const zend_function_entry funcoes[] = {
    PHP_FE(em_reais, arginfo_em_reais)
    PHP_FE_END
};

zend_module_entry loja_module_entry = {
    STANDARD_MODULE_HEADER,
    "loja", funcoes,
    NULL, NULL, NULL, NULL, NULL,
    "0.1.0",
    STANDARD_MODULE_PROPERTIES
};

#ifdef COMPILE_DL_LOJA
ZEND_GET_MODULE(loja)
#endif
```

## Lendo aos poucos

| Trecho | O que diz ao PHP |
| --- | --- |
| `arginfo_em_reais` | a assinatura: um inteiro entra, um texto sai |
| `PHP_FUNCTION(em_reais)` | aqui começa o corpo da função |
| `ZEND_PARSE_PARAMETERS_START(1, 1)` | no mínimo um argumento, no máximo um |
| `Z_PARAM_LONG` | converta para inteiro, ou lance o erro de tipo |
| `RETURN_STR` | devolva este texto |
| `loja_module_entry` | a ficha da extensão: nome, funções e versão |

Os cinco `NULL` são ganchos vazios: o que fazer quando o PHP liga, quando desliga, quando começa e termina uma visita, e o que mostrar no `phpinfo`.

`strpprintf` pede memória ao PHP e devolve um texto que ele sabe soltar depois. Em C, **cada pedaço de memória tem um responsável**, e esquecer disso é a maior fonte de defeitos.

## Compilar

São necessários um compilador de C e o `phpize`, que vem com os arquivos de desenvolvimento do PHP (`php8.6-dev` no Ubuntu):

```bash
phpize
./configure
make
```

```text saída
PHP Api Version:         20261112
Zend Module Api No:      20261112
Zend Extension Api No:   420261112
Build complete.
Don't forget to run 'make test'.

modules/loja.so: ELF 64-bit LSB shared object
```

Usando:

```php usa.php
<?php

echo em_reais(184300), "\n";
echo em_reais(5), "\n";

try {
    echo em_reais(-1), "\n";
} catch (ValueError $e) {
    echo $e->getMessage(), "\n";
}

echo new ReflectionFunction('em_reais');
```

Rodando com `php usa.php`:

```text saída
R$ 1843,00
R$ 0,05
em_reais(): Argument #1 ($centavos) must be zero or greater
Function [ <internal:loja> function em_reais ] {

  - Parameters [1] {
    Parameter #0 [ <required> int $centavos ]
  }
  - Return [ string ]
}
```

O PHP trata a função como qualquer outra das suas. Até a reflexão a enxerga, por causa da assinatura declarada.

## Mais rápido quanto?

```php mede.php
<?php

function em_reais_php(int $centavos): string
{
    return sprintf('R$ %d,%02d', intdiv($centavos, 100), $centavos % 100);
}

foreach (['em_reais_php', 'em_reais'] as $funcao) {
    $inicio = hrtime(true);

    for ($i = 0; $i < 3_000_000; $i++) {
        $funcao($i);
    }

    printf("%-13s %d ms\n", $funcao, (hrtime(true) - $inicio) / 1e6);
}
```

Rodando com `php mede.php`:

```text saída
em_reais_php  264 ms
em_reais      173 ms
```

São três milhões de chamadas. Uma página faz talvez cem, e a diferença não chega a um centésimo de milissegundo. **Velocidade raramente justifica** uma extensão pequena.

## Quando faz sentido

- Usar uma biblioteca em C que já existe, como as de imagem ou de banco.
- Mexer em algo que o PHP não alcança, como um perfilador.
- Uma conta central no negócio, medida, em que nem o JIT resolveu.

Antes disso, há opções mais leves:

| Opção | O que é |
| --- | --- |
| Pacote do Composer | PHP comum; resolve quase tudo |
| FFI | o PHP chama uma biblioteca em C pronta, sem compilar extensão |
| Outro programa | um serviço à parte, em outra linguagem |

:::perigo
Um erro em PHP vira uma exceção. Um erro de memória em C derruba o processo, e pode abrir uma falha de segurança. Instale só extensões de origem conhecida, e trate as suas com testes e revisão redobrados.
:::

> [!nao] Para começar de verdade
>
> O código do PHP traz um gerador, o `ext_skel.php`, que cria o esqueleto com testes. A extensão precisa ser compilada para cada versão do PHP, e o **PIE** é a ferramenta atual para distribuir e instalar.

> [!atencao] O que fica
>
> Extensão é C que o PHP carrega: receita, função, ficha e compilação. Conheça o mecanismo, e procure um pacote antes de ligar o torno.

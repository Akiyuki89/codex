> [!definicao]
>
> **YARA** é uma ferramenta e uma linguagem para **reconhecer arquivos por padrões**. Você escreve uma regra com trechos de texto ou bytes e uma condição. O programa diz que arquivos combinam.

> [!analogia] A receita reconhecida pelo sabor
>
> “Tem canela.” Metade da confeitaria tem. “Tem canela, raspa de limão e um toque de pimenta, e é um bolo.” Agora só pode ser o da tia Nair, mesmo em outra forma e com outra cobertura.

```animacao
sabor-da-receita
```

## Uma regra inteira

```text boleto.yar
rule Boleto_Falso_Exemplo
{
    meta:
        autor     = "escola"
        data      = "2026-12-30"
        descricao = "arquivo de estudo que imita um boleto"

    strings:
        $titulo  = "Boleto bancário" nocase
        $pasta   = "\\upd\\upd.exe"
        $dominio = "atualiza-boleto.example"
        $inicio  = { 4D 5A }

    condition:
        $inicio at 0 and filesize < 2MB and 2 of ($titulo, $pasta, $dominio)
}
```

| Parte | Serve para |
| --- | --- |
| `meta` | quem escreveu, quando e por quê |
| `strings` | os trechos procurados: texto, bytes ou expressão regular |
| `condition` | a combinação que faz a regra valer |

`{ 4D 5A }` são os dois primeiros bytes de todo programa do Windows, as letras `MZ`. `at 0` exige que estejam no começo.

## Rodar

Os arquivos abaixo são **de mentira**: texto com as marcas escolhidas.

```bash
yara -r boleto.yar pasta
```

```text saída
Boleto_Falso_Exemplo pasta/suspeito1.bin
```

Eram **dois** suspeitos, e a regra achou um. Antes de afrouxar a condição, pergunte o que ela enxergou no outro.

## Ver o que combinou

A opção `-s` mostra os trechos encontrados. Para diagnóstico, use uma regra que aceite qualquer um deles:

```text saída
Qualquer_Um pasta/suspeito2.bin
0x1b:$c: atualiza-boleto.example
```

Só o domínio apareceu. O título está lá, escrito “BOLETO BANCÁRIO”, e escapou: o `nocase` só ignora maiúsculas em letras **sem acento**. Para o computador, `Á` e `á` são bytes diferentes. A correção é escolher o pedaço sem acento:

```text
$titulo = "boleto banc" nocase
```

```text saída
Boleto_Falso_Exemplo pasta/suspeito1.bin
Boleto_Falso_Exemplo pasta/suspeito2.bin
```

Dois suspeitos, nenhum engano.

## A versão apressada

E se, em vez disso, a condição virasse `any of them`, que vale com **qualquer** trecho?

```text saída
Qualquer_Um pasta/aviso-aos-pais.txt
Qualquer_Um pasta/programa-do-banco.bin
Qualquer_Um pasta/suspeito1.bin
Qualquer_Um pasta/suspeito2.bin
```

Pegou os dois, mais o programa legítimo do banco e até o **aviso que a escola mandou aos pais**. Um texto sobre o golpe cita as mesmas palavras do golpe. Exigir `MZ` no começo e duas marcas juntas evita os dois enganos.

## Escolher bons trechos

| Bom | Ruim |
| --- | --- |
| caminho próprio, nome interno do projeto | “http”, “Windows”, “error” |
| frase com erro de digitação | nome de função comum |
| combinação rara de três coisas comuns | um único trecho curto |

O artigo [escrever YARA que não erra](/conceitos/escrever-yara-que-nao-erra) aprofunda a escolha e os testes.

## Onde usar

- examinar anexos antes da entrega;
- procurar um arquivo em todas as máquinas, pelo EDR;
- examinar a [memória](/conceitos/memoria-com-volatility);
- classificar uma coleção de arquivos.

E onde **não** usar: para eventos de registro existe [Sigma](/conceitos/regras-de-deteccao-com-sigma); para tráfego, [Suricata](/conceitos/regras-de-rede-com-suricata).

## Regras dos outros

Há coleções públicas boas. Antes de ligar:

- [ ] licença permite o seu uso?
- [ ] rodou contra uma pasta grande de programas **bons**?
- [ ] entrou em modo de aviso, por uma semana?
- [ ] tem data, para aposentar um dia?

O projeto original está em manutenção, e o desenvolvimento segue no **YARA-X**, reescrito em Rust. As regras são quase todas compatíveis.

> [!nao] Arquivos inofensivos
>
> Os “suspeitos” têm uma linha de texto. A saída é do YARA 4.5, em contêiner. O YARA-X não foi testado aqui.

> [!atencao] Comece pelo falso positivo
>
> Antes de testar a regra no arquivo ruim, rode em `C:\Program Files` ou `/usr/bin`. Se acusar algo ali, volte à prancheta sem ter incomodado ninguém.

## Fontes

- [Documentação do YARA](https://yara.readthedocs.io/)
- [YARA-X](https://virustotal.github.io/yara-x/)

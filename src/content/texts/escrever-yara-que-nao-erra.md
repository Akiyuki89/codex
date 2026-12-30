> [!definicao]
>
> O **YARA** é uma linguagem para descrever arquivos: “contém este texto **e** aquele, é um programa, tem menos de 1 MB”. Uma ferramenta percorre pastas e diz quais arquivos combinam. É muito usada para achar parentes de uma amostra.

> [!analogia] A descrição do ônibus
>
> “É grande e tem rodas.” Passaram três caminhões e um trator. “É azul.” Dois ônibus da linha errada. “É azul, com 512 na frente **e** um adesivo de girassol na porta.” Só há um. E se amanhã tirarem o adesivo? “512, e mais uma dessas três coisas” ainda acerta.

```animacao
descricao-do-onibus
```

## A primeira tentativa

```text ruim.yar
rule Leitor_ruim
{
    strings:
        $a = "GET /"
    condition:
        $a
}
```

Três partes: o **nome**, os textos (`strings`) e a **condição**. Ela acha a amostra? Sim. E o que mais?

```bash
yara -r ruim.yar .                       # acha a amostra
yara -r ruim.yar /usr | wc -l            # e nos arquivos do sistema?
```

```text saída
Leitor_ruim leitor
no sistema: 20 arquivos
/usr/bin/openssl
```

Todo programa que fala HTTP tem esse texto. Ligada na escola, essa regra acusaria ferramentas comuns, e em um dia ninguém olharia mais.

## O que é só dela?

Liste os textos da amostra e risque os que existem em outros lugares:

| Texto | É raro? |
| --- | --- |
| `GET /` | não |
| `127.0.0.1` | não |
| `Leitor de PDF Rapido` | sim, e fácil de mudar |
| `LeitorRapido/` | sim |
| `.leitor.conf` | sim |
| os bytes do nome cifrado | sim, enquanto a chave for a mesma |

## A regra boa

```text boa.yar
rule Leitor_Rapido
{
    meta:
        descricao = "Amostra de estudo Leitor Rapido e versoes proximas"
        autor     = "CODEX"
        data      = "2026-12-30"
        confianca = "alta"

    strings:
        $agente = "LeitorRapido/"
        $marca  = "/.leitor.conf"
        $tela   = "Leitor de PDF Rapido"
        $final  = { 74 33 34 2c 3b 36 33 3e }   // ".invalid" com XOR 0x5a

    condition:
        uint32(0) == 0x464c457f        // começa com 7f E L F
        and filesize < 1MB
        and 2 of them
}
```

- `uint32(0)` lê os primeiros quatro bytes. A conta é de trás para frente: por isso `46 4c 45 7f`.
- `filesize` corta arquivos grandes, e a busca fica rápida.
- `2 of them`: quaisquer dois dos quatro textos. Se o autor mudar um, ainda acha.
- `{ … }` são **bytes**, em hexadecimal.

O texto cifrado também pode ser pedido assim: `".invalid" xor`. O YARA testa as 255 chaves para você.

## Testar dos dois lados

Uma regra precisa de **dois** testes: acha o que deve e **cala** no resto. Fizemos uma “versão 4” da amostra, com outro agente:

```bash teste.sh
#!/bin/bash
for regra in ruim.yar boa.yar; do
  acha=$(yara -r "$regra" familia | wc -l)
  erra=$(yara -r "$regra" /usr/bin /usr/lib /usr/sbin 2>/dev/null | wc -l)
  echo "$regra  achou $acha de 2 da família, acusou $erra arquivos bons"
done
```

```text saída
ruim.yar  achou 2 de 2 da família, acusou 17 arquivos bons
boa.yar   achou 2 de 2 da família, acusou 0 arquivos bons

arquivos bons testados: 10154
```

A boa achou as duas versões, sem acusar ninguém. É esse par de números que se mostra ao pedir para ligar uma regra.

## Erros comuns

| Erro | Efeito |
| --- | --- |
| texto curto, de 3 ou 4 letras | aparece por acaso em arquivos grandes |
| texto do **empacotador**, e não da amostra | acusa todo programa que usa UPX |
| texto de uma biblioteca | acusa todos que a usam |
| só hash na condição | uma lista de hashes faz isso melhor |
| exigir **todos** os textos | a versão seguinte escapa |

## Onde usar

- Em uma **pasta** de amostras, para agrupar famílias.
- Em arquivos que **chegam**: anexos, envios do portal.
- Na [memória](/conceitos/memoria-com-volatility), onde o programa está aberto e os textos aparecem.
- No servidor inteiro, de madrugada: a busca lê tudo e pesa.

O projeto tem uma reescrita, o **YARA-X**, em Rust, que aceita quase todas as regras de hoje.

- [ ] Nome claro e `meta` preenchido
- [ ] Traços raros, conferidos em arquivos bons
- [ ] Condição com tipo e tamanho
- [ ] Teste com família **e** com arquivos bons, automático
- [ ] Data para rever

> [!nao] Regra copiada da internet
>
> Teste como se fosse sua. Muitas foram feitas para outro ambiente, e algumas acusam programas que **você** usa.

> [!atencao] Guarde o teste junto
>
> A regra, uma lista de hashes que ela deve achar e o resultado em arquivos bons vão para o Git, como [código](/conceitos/deteccao-como-codigo). Quem mudar a regra roda o teste.

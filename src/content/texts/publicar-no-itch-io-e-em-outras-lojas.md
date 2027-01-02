> [!definicao]
>
> A Steam não é o único lugar. Para o primeiro jogo, o **itch.io** costuma ser melhor: é de graça, aceita qualquer tamanho e não tem fila. Depois vêm a Epic, as lojas de celular e os consoles.

> [!analogia] A mesinha na calçada
>
> Antes da loja no shopping, o seu Tião pôs uma **mesinha** na calçada. Sem aluguel. Dez pessoas pararam, três compraram, uma disse que a roda prendia. Aquela frase valeu mais que a vitrine do shopping.

```animacao
mesinha-na-calcada-cpp
```

## Comparando

| Loja | Entrar | Parte dela | Bom para |
| --- | --- | --- | --- |
| **itch.io** | Grátis | Você escolhe. O padrão é 10% | Primeiro jogo, jam, protótipo |
| **Steam** | US$ 100 por jogo | 30% no começo | Vender para computador |
| **Epic** | US$ 100 por jogo, devolvidos | 0% do primeiro US$ 1 milhão por ano, depois 12% | Segunda loja |
| **Google Play** | Uma taxa única | Varia | Android |
| **App Store** | Uma anuidade | Varia | iPhone e iPad |
| **Consoles** | Contrato com a fabricante | Combinado no contrato | Jogo já provado |

Números vistos em dezembro de 2026. Confira sempre na página oficial da loja.

## itch.io, do zero ao ar

**Uma tarde**

```fluxo
Criar a conta -> Novo projeto -> Enviar o .zip -> Três imagens e um texto -> "Rascunho" -> Testar em outro computador -> Público
```

O `butler`, o programa de envio deles, manda só o que mudou:

```bash trecho
butler push entrega/web     sua-conta/faisca:web
butler push entrega/windows sua-conta/faisca:windows --userversion 1.0.3
```

Marque a versão da web como "**jogar no navegador**". Muita gente clica para jogar. Pouca gente baixa um `.zip` de um desconhecido. Para gerar essa versão, veja [Emscripten](/conceitos/webassembly-com-emscripten-em-jogos).

## Android

Contas **pessoais** criadas depois de 13 de novembro de 2023 precisam de um teste fechado com pelo menos **12 pessoas**, inscritas por **14 dias seguidos**, antes de abrir ao público. Junte essas pessoas **antes** de terminar o jogo. Contas de empresa estão dispensadas.

Some ainda: política de privacidade, questionário de idade, declaração sobre dados coletados e o formato `.aab`.

## iPhone

Exige a assinatura anual de desenvolvedor e um Mac para montar o pacote, ou um serviço na nuvem com um. A revisão é feita por pessoas, e recusa por motivos pequenos: um botão que não faz nada, um texto "em breve".

## Consoles

Sony, Nintendo e Microsoft avaliam a **empresa** e o jogo, emprestam ou vendem o aparelho de desenvolvimento e pedem uma lista longa de testes. O conteúdo é sob sigilo. Muitos estúdios pequenos contratam quem já faz isso.

## Em qual começar?

```ramos
Como é o seu jogo?
Primeiro, ou de jam -> itch.io, com versão no navegador
Para vender no computador -> Steam, com a página cedo
Curto, de toque -> Android, com os 12 testadores combinados
Já vende bem -> A segunda loja, e depois consoles
```

> [!nao] O sistema reclama do meu jogo
>
> No Windows, um programa novo e sem **assinatura digital** mostra um aviso assustador. Lojas resolvem isso instalando por você. No download direto, explique na página, ou compre um certificado.

> [!atencao] Seis lojas, seis trabalhos
>
> Cada uma tem atualização, avaliação para responder e formulário. Comece em **uma**, aprenda, e depois leve para as outras.

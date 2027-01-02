> [!definicao]
>
> Nome, e-mail, endereço de internet, voz, tempo de jogo ligado a uma conta: tudo isso é **dado pessoal**. No Brasil, a **LGPD** diz como tratar. Para quem faz jogos que crianças podem acessar, o **ECA Digital**, a Lei 15.211 de 2025, acrescenta deveres.

> [!analogia] A ficha da oficina
>
> Para consertar o carrinho, o seu Tião anota o nome e o telefone. **Não** pergunta a escola do neto, nem a que horas a casa fica vazia. Entregou o carrinho, a ficha vai para o lixo, rasgada. Ninguém rouba um papel que não existe.

```animacao
ficha-rasgada-cpp
```

## Antes de guardar, pergunte

| Pergunta | Exemplo bom |
| --- | --- |
| Para quê? | "Saber em que fase as pessoas desistem" |
| Preciso de quem é? | Não. Um número sorteado por instalação resolve |
| Por quanto tempo? | Noventa dias, e depois só os totais |
| Quem vê? | Duas pessoas |
| Consigo apagar se pedirem? | Sim, há um botão |

## Medir sem vigiar

```cpp evento.cpp
#include <print>
#include <random>
#include <string>

// um número por instalação, sem ligação com nome, e-mail ou aparelho
std::string sortear() {
    std::random_device acaso;
    return std::format("{:08x}{:08x}", acaso(), acaso());
}

struct Telemetria {
    bool permitido = false;                          // começa desligada: a pessoa escolhe
    std::string instalacao;

    void fase_terminada(int fase, int segundos) const {
        if (!permitido) { std::println("(nada enviado)"); return; }
        int faixa = segundos / 30 * 30;              // de 30 em 30: serve para ajustar a fase, e diz menos da pessoa
        std::println(R"({{"evento":"fase","fase":{},"segundos":{},"instalacao":"{} dígitos"}})", fase, faixa, instalacao.size());
    }
};

int main() {
    Telemetria t;
    t.fase_terminada(3, 97);
    t.permitido = true; t.instalacao = sortear();    // a pessoa aceitou na tela de opções
    t.fase_terminada(3, 97);
}
```

```bash
g++ -std=c++23 evento.cpp -o evento && ./evento
```

```text saída
(nada enviado)
{"evento":"fase","fase":3,"segundos":90,"instalacao":"16 dígitos"}
```

Mesmo assim, o endereço de internet chega ao seu servidor. Não grave, ou apague logo.

## Os direitos da pessoa

Saber o que você tem, corrigir, **apagar**, levar embora e retirar o consentimento. Na prática: uma página de privacidade que se entende, um e-mail que alguém lê, e um jeito de apagar a conta **dentro** do jogo. As lojas de celular também pedem isso.

## Crianças e adolescentes

O ECA Digital vale desde **17 de março de 2026** para produtos voltados a menores ou de **acesso provável** por eles. Um jogo colorido de robô entra. Entre os deveres que as fontes oficiais descrevem:

- Conferir a idade por um meio **confiável**. Só perguntar "você tem 18 anos?" não vale quando a lei exige a conferência.
- Contas de menores de até 16 anos **ligadas** à de um responsável.
- Controles para a família, com a proteção maior já ligada.
- Sem [caixas-surpresa pagas](/conceitos/preco-modelos-de-receita-e-loot-boxes).

Quem fiscaliza é a **ANPD**, que publica orientações e perguntas frequentes. O que se aplica ao **seu** jogo depende de detalhes. Leia o material dela, e fale com um advogado antes de lançar.

## Menos é o melhor plano

```ramos
O seu jogo precisa de conta?
Joga sozinho, sem internet -> Não colete nada. A página de privacidade tem três linhas
Quer saber onde as pessoas travam -> Telemetria opcional, sem identificar
Tem conversa entre jogadores -> Denúncia, bloqueio, filtro, e mais regras
Público infantil -> Sem conversa aberta, sem anúncio dirigido, sem perfil
```

Um jogo sem conta e sem rede, que salva no próprio computador, resolve quase tudo desta página.

## Vazou

Feche o buraco, guarde as provas, descubra de quem era. Havendo risco, a lei manda avisar a ANPD e as pessoas, em prazo curto. Tenha isso escrito **antes**, com telefones.

> [!nao] Bibliotecas de terceiros
>
> O anúncio, o placar e o relatório de quedas também coletam. Para a pessoa, quem coletou foi **você**. Leia o que cada um manda, e ponha na página de privacidade.

> [!atencao] O relatório de queda entrega
>
> Um despejo de memória pode levar junto o nome do usuário no caminho da pasta e o texto que a pessoa digitava. Limpe antes de enviar, e peça licença.

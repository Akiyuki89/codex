> [!definicao]
>
> O **exagero** acontece quando se segue a **forma** da arquitetura limpa onde ela não protege nada: arquivos que só repassam, cópias idênticas, interfaces sem motivo.

> [!analogia] Doze carimbos para uma caneta
>
> Para pegar uma caneta no almoxarifado: formulário, assinatura do chefe, carimbo do setor, cópia para o arquivo. Cada passo nasceu de um motivo, um dia, para comprar um **trator**. Para a caneta, ninguém tirou. Resultado: as pessoas trazem caneta de casa. No código também: quando o caminho certo tem doze arquivos, alguém abre um **atalho**, e a arquitetura que era para proteger é a primeira a ser ignorada.

```animacao
doze-carimbos-java
```

## Um texto e oito tipos

Mostrar o nome de um produto. A versão com todos os carimbos:

```java Carimbos.java
record ProdutoLinha(int id, String nome) { }
record ProdutoDominio(int id, String nome) { }
record BuscarProdutoSaida(int id, String nome) { }
record ProdutoResposta(int id, String nome) { }

interface ProdutoGateway { ProdutoDominio buscar(int id); }
interface BuscarProdutoUseCase { BuscarProdutoSaida executar(int id); }

class ProdutoGatewayImpl implements ProdutoGateway {
    public ProdutoDominio buscar(int id) { var l = new ProdutoLinha(id, "bolo"); return new ProdutoDominio(l.id(), l.nome()); }
}

class BuscarProdutoUseCaseImpl implements BuscarProdutoUseCase {
    private final ProdutoGateway gateway = new ProdutoGatewayImpl();
    public BuscarProdutoSaida executar(int id) { var p = gateway.buscar(id); return new BuscarProdutoSaida(p.id(), p.nome()); }
}

void main() {
    var s = new BuscarProdutoUseCaseImpl().executar(7);
    IO.println(new ProdutoResposta(s.id(), s.nome()));
}
```

```java Direto.java
record Produto(int id, String nome) { }

Produto buscar(int id) { return new Produto(id, "bolo"); }        // a consulta vai aqui

void main() { IO.println(buscar(7)); }
```

Rodando com `java Direto.java`:

```text saída
ProdutoResposta[id=7, nome=bolo]
Produto[id=7, nome=bolo]

Carimbos: 8 tipo(s); cópias do nome: 3
Direto: 1 tipo(s); cópias do nome: 0
```

As duas fazem o mesmo. Procure uma **decisão** na primeira. Não há nenhuma. São três cópias para proteger um texto de si mesmo.

## Os exageros mais comuns

| Exagero | Pergunta que o desfaz |
| --- | --- |
| `X` e `XImpl` para tudo | Quem mais vai cumprir esta interface? |
| Caso de uso de uma linha | O que ele coordena? |
| Uma cópia por camada | Os donos são diferentes? |
| `Request`, `Command`, `Input` e `Dto` iguais | Algum já mudou sozinho? |
| Um módulo por camada por assunto | O build ficou mais rápido? |
| Classe `Presenter` em uma API de JSON | O que ela apresenta? |
| Domínio com `Optional`, `Either` e `Result` | A Lia entenderia este código? |

## O que é de verdade necessário

Se tirar tudo, sobram **três** coisas. É o que faz a arquitetura limpa funcionar:

1. As regras não importam tecnologia
2. As portas de **saída** são interfaces, e moram com as regras
3. Um lugar de fora monta tudo

Interface de entrada, `Presenter`, um objeto por camada e o resto são **opcionais**. Use quando um problema pedir.

## A prova do “e se eu apagar?”

Pegue um arquivo suspeito e pergunte o que se perde sem ele:

- “Nada, só um pulo a menos” → **apague**
- “O teste fica lento” → fica
- “A tela passaria a mudar a tabela” → fica
- “O livro diz que precisa” → apague, e veja se alguém sente falta

A IDE ajuda: *Inline* faz o contrário de extrair, e junta uma interface ao seu único cumpridor.

## Por que acontece

Quase nunca é má vontade. É um modelo copiado com todas as peças, uma ferramenta que gera dez arquivos por tela ou o medo de “fazer errado”. E há o elogio fácil: vinte pastas **parecem** mais sérias que cinco.

Um bom sinal é o tempo de quem chega. Se uma pessoa nova consegue acrescentar um campo no primeiro dia, está no tamanho certo.

- [ ] Todo arquivo faz algo além de repassar
- [ ] As cópias existem porque os donos são diferentes
- [ ] Interface na entrada só com motivo
- [ ] Alguém já apagou uma camada este ano

> [!nao] O outro lado do exagero
>
> Simplicidade também vira religião. “Aqui não usamos camadas” não ajuda quando há cem regras em um controlador. A pergunta é sempre a mesma: **o que isto protege?**

> [!atencao] Gerador de código
>
> Se criar um caso exige um gerador, porque são muitos arquivos, o problema não é a digitação. Alguém vai precisar **ler** todos eles.

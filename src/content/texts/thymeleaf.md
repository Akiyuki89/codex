> [!definicao]
>
> O **Thymeleaf** monta páginas **HTML no servidor**. Você escreve um HTML comum com alguns atributos especiais, `th:`, e ele troca cada um pelo valor vindo do Java.

> [!analogia] A marmita pronta
>
> Uma API entrega os **ingredientes**: arroz cru, feijão cru e a receita. Quem recebe precisa de fogão, panela e tempo. A página do servidor é a **marmita**: chega montada, é só abrir. Para uma cozinha grande, com pratos que mudam na mesa, os ingredientes são melhores. Para almoçar no trabalho, ninguém quer levar um fogão.

```animacao
marmita-pronta-java
```

## O modelo

```html src/main/resources/templates/cardapio.html
<!DOCTYPE html>
<html lang="pt-BR" xmlns:th="http://www.thymeleaf.org">
<head><title>Cantina</title></head>
<body>
  <h1>Cardápio</h1>
  <ul>
    <li th:each="p : ${produtos}">
      <span th:text="${p.nome}">Nome de exemplo</span>
      <em th:if="${p.centavos < 400}">promoção</em>
    </li>
  </ul>

  <form th:action="@{/cardapio}" th:object="${novo}" method="post">
    <input th:field="*{nome}">
    <small th:errors="*{nome}">erro</small>
    <button>Cadastrar</button>
  </form>
</body>
</html>
```

Abra esse arquivo direto no navegador, sem servidor, e ele **funciona**: aparece “Nome de exemplo”. Quem cuida do desenho pode trabalhar nele sem rodar o Java.

## O controlador

```java src/main/java/cantina/CardapioController.java
package cantina;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

record Produto(String nome, int centavos) { }
record NovoProduto(@NotBlank(message = "diga o nome do produto") String nome) { }

@Controller
@RequestMapping("/cardapio")
class CardapioController {
    private final List<Produto> produtos = new CopyOnWriteArrayList<>(
        List.of(new Produto("Café", 500), new Produto("Pão", 300)));

    @GetMapping
    String ver(Model modelo) {
        modelo.addAttribute("produtos", produtos);
        modelo.addAttribute("novo", new NovoProduto(""));
        return "cardapio";                       // templates/cardapio.html
    }

    @PostMapping
    String cadastrar(@Valid @ModelAttribute("novo") NovoProduto novo, BindingResult erros, Model modelo) {
        if (erros.hasErrors()) {
            modelo.addAttribute("produtos", produtos);
            return "cardapio";                   // a mesma página, com os erros
        }
        produtos.add(new Produto(novo.nome(), 700));
        return "redirect:/cardapio";             // vá para lá e recarregue
    }
}
```

Aqui é `@Controller`, sem o `Rest`. O texto devolvido é o **nome do modelo**.

```text saída
  <ul>
    <li>
      <span>Café</span>
      
    </li>
    <li>
      <span>Pão</span>
      <em>promoção</em>
    </li>
  </ul>
```

Os `th:` sumiram. O navegador recebeu HTML puro.

## O texto que veio de fora

Alguém cadastra um produto com um pedaço de HTML no nome:

```text saída
302 -> http://localhost:8080/cardapio
      <span>&lt;b&gt;Bolo&lt;/b&gt;</span>
    <small>diga o nome do produto</small>
```

O `th:text` trocou os sinais `<` e `>` por códigos. O navegador vai **mostrar** `<b>Bolo</b>` como letras, em vez de obedecer. É a proteção contra XSS, e vem de graça. O `th:utext`, com *u* de *unescaped*, desliga isso: não o use com nada que alguém digitou.

## Gravou? Redirecione

O 302 da primeira linha manda o navegador **buscar** a página de novo. Sem ele, apertar F5 reenviaria o formulário, e o produto entraria duas vezes.

## Um pouco de movimento

Para trocar só um pedaço da página, sem um projeto de JavaScript, muita gente junta o **htmx**: atributos no HTML que buscam um fragmento e o encaixam. O Thymeleaf devolve só um pedaço com `return "cardapio :: lista"`.

| | Thymeleaf | React, Vue, Angular |
| --- | --- | --- |
| Projetos para manter | **Um** | Dois |
| Primeira tela | Rápida | Depende |
| Tela muito interativa | Difícil | **Natural** |
| Painel interno, site, formulário | **Ótimo** | Exagero |

- [ ] Nenhum `th:utext` com texto de pessoas
- [ ] Todo formulário que grava termina em `redirect:`
- [ ] Os erros aparecem ao lado do campo
- [ ] O formulário usa `th:action`, que põe a proteção contra CSRF quando há Spring Security

> [!nao] Outros motores
>
> O **JTE** e o **JStachio** conferem os modelos na compilação e são mais rápidos. O Freemarker é antigo e continua firme.

> [!atencao] Regra dentro da página
>
> Um `th:if` com três condições de negócio é uma regra que ninguém vai achar. Calcule no Java e entregue à página um `true` ou `false` com nome claro.

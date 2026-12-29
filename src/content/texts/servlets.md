> [!definicao]
>
> Um **servlet** é uma classe Java que responde a pedidos da web. Quem a chama é o **contêiner**, um programa como o **Tomcat**, que cuida da porta, das conexões e das threads.

> [!analogia] O salão de festas alugado
>
> Você aluga um salão para o aniversário. O salão já tem **porta, luz, banheiro, segurança e garçons**. Você traz só a **festa**: a decoração e o bolo. Amanhã, outra família usa o mesmo salão, com outra festa. O contêiner é o salão. O servlet é a festa. E o segurança na entrada, que olha o convite de todo mundo, é o filtro.

```animacao
salao-alugado-java
```

## A festa

```java Cardapio.java
import jakarta.servlet.http.*;
import java.io.IOException;

public class Cardapio extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest pedido, HttpServletResponse resposta) throws IOException {
        String nome = pedido.getParameter("nome");

        resposta.setContentType("text/plain; charset=utf-8");
        if (nome == null || nome.isBlank()) {
            resposta.setStatus(400);
            resposta.getWriter().println("diga o nome do prato");
            return;
        }
        resposta.getWriter().println(nome + " sai em 10 minutos");
    }
}
```

Há um método para cada tipo de pedido: `doGet`, `doPost`, `doPut`, `doDelete`. Se você não escrever o `doPost`, o contêiner responde **405** sozinho.

## O salão

O Tomcat pode ser um programa instalado, ou uma biblioteca **dentro** do seu:

```java Salao.java
import java.io.File;
import org.apache.catalina.startup.Tomcat;

void main() throws Exception {
    var tomcat = new Tomcat();
    tomcat.setBaseDir("/tmp/salao");
    tomcat.setPort(8080);
    tomcat.getConnector();

    var app = tomcat.addContext("", new File(".").getAbsolutePath());
    Tomcat.addServlet(app, "cardapio", new Cardapio());
    app.addServletMappingDecoded("/cardapio", "cardapio");
    Porteiro.instalar(app);

    tomcat.start();
    tomcat.getServer().await();
}
```

## O segurança na porta

Um **filtro** vê todos os pedidos antes do servlet, e todas as respostas depois. Serve para o que vale para todos: login, log, medida de tempo.

```java Porteiro.java
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import org.apache.catalina.Context;
import org.apache.tomcat.util.descriptor.web.*;

public class Porteiro implements Filter {

    @Override
    public void doFilter(ServletRequest pedido, ServletResponse resposta, FilterChain resto)
            throws IOException, ServletException {
        var http = (HttpServletRequest) pedido;
        ((HttpServletResponse) resposta).setHeader("X-Atendido-Por", "porteiro");
        resto.doFilter(pedido, resposta);   // deixa entrar
        System.out.println(http.getMethod() + " " + http.getRequestURI()
            + " -> " + ((HttpServletResponse) resposta).getStatus());
    }

    static void instalar(Context app) {
        var def = new FilterDef();
        def.setFilterName("porteiro");
        def.setFilter(new Porteiro());
        app.addFilterDef(def);
        var onde = new FilterMap();
        onde.setFilterName("porteiro");
        onde.addURLPattern("/*");
        app.addFilterMap(onde);
    }
}
```

Quem não chama `resto.doFilter` barra o pedido ali mesmo.

```bash
curl -i "localhost:8080/cardapio?nome=bolo"
```

```text saída
HTTP/1.1 200 
X-Atendido-Por: porteiro
Content-Type: text/plain;charset=utf-8

bolo sai em 10 minutos
```

E o porteiro anotou os três pedidos que fizemos: o certo, um sem o nome e um `POST`:

```text saída
GET /cardapio -> 200
GET /cardapio -> 400
POST /cardapio -> 405
```

## Um só para todos

O contêiner cria **um** objeto `Cardapio` e o usa em **todos** os pedidos, em várias threads ao mesmo tempo. Então isto é um desastre:

```java
public class Cardapio extends HttpServlet {
    private String cliente;   // o Rui grava aqui, a Bia lê
}
```

Com dois pedidos juntos, um cliente vê os dados do outro. Use **variáveis locais**. No Spring vale a mesma regra, porque os controladores também são um só.

## WAR ou JAR

| | WAR | JAR com o servidor dentro |
| --- | --- | --- |
| O que vai | Só a festa | A festa e o salão |
| Quem tem o Tomcat | A máquina | O seu programa |
| Vários programas juntos | Sim | Um por processo |
| Onde aparece | Empresas com servidores antigos | Quase todo projeto novo |

Com contêineres Docker, o segundo ganhou: um arquivo, um comando, a mesma versão em todo lugar.

## E o Spring?

O Spring MVC tem **um** servlet, o `DispatcherServlet`, que recebe tudo e procura qual dos seus métodos deve responder. Quando você ler no rastro de um erro `ApplicationFilterChain.doFilter`, agora sabe o que é: o porteiro.

- [ ] Nenhum campo que muda no servlet
- [ ] Todo caminho define um número de resposta
- [ ] O que vale para todos está em um filtro

> [!nao] Preciso escrever um?
>
> Em um projeto novo, dificilmente. Vale entender, porque os erros, os filtros e os limites de threads vêm daqui.

> [!atencao] Escrever HTML com println
>
> Colar o texto que a pessoa digitou no meio do HTML abre a porta para que ela injete código na página. Use uma ferramenta de templates, que troca os caracteres especiais.

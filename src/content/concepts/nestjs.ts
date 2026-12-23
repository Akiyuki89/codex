import type { ConceptMap } from "../types";

export const nestjs = {
  "controladores-do-nestjs": {
    slug: "controladores-do-nestjs",
    title: "Controladores do NestJS",
    domain: "back-end",
    track: "nestjs",
    aliases: ["Controller", "@Controller", "@Get", "Rotas no NestJS"],
    keywords: ["rota", "parâmetro", "decorador", "404", "NotFoundException", "requisição"],
    summary: "Classes que recebem as requisições de um endereço e devolvem a resposta.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Requisição", detail: "`GET /produtos/1`" },
        { title: "Controlador", detail: "O método com `@Get(\":id\")` é escolhido." },
        { title: "Resposta", detail: "O valor devolvido vira JSON." },
      ],
    },
    visualCaption: "O decorador liga o método ao verbo e ao caminho HTTP.",
    whatItIs: ["Um controlador é uma classe com `@Controller`. Cada método com um decorador como `@Get` ou `@Post` atende uma rota."],
    problem: ["Interpretar o endereço, ler parâmetros e montar a resposta são tarefas repetitivas. O Nest cuida delas, e o método fica só com a decisão do que responder."],
    howItWorks: [
      "`@Controller(\"produtos\")` define o início do caminho.",
      "`@Get(\":id\")` completa o caminho com um parâmetro.",
      "`@Param`, `@Query` e `@Body` entregam partes da requisição.",
      "Objetos devolvidos viram JSON, e exceções do Nest viram o status correspondente.",
    ],
    whenToUse: ["Um controlador para cada assunto da API.", "Para traduzir HTTP em chamadas aos serviços."],
    limitations: ["Regras de negócio não devem ficar aqui: são difíceis de testar e de reaproveitar.", "Parâmetros de rota chegam como texto. Converta com `ParseIntPipe`."],
    example: {
      intro: "Busque um produto pelo número e responda 404 quando ele não existir.",
      samples: [{ language: "TypeScript", external: true, code: `import { Controller, Get, NotFoundException, Param, ParseIntPipe } from "@nestjs/common";

const produtos = [{ id: 1, nome: "Caderno" }];

@Controller("produtos")
export class ProdutosController {
  @Get()
  listar() {
    return produtos;
  }

  @Get(":id")
  buscar(@Param("id", ParseIntPipe) id: number) {
    const produto = produtos.find((item) => item.id === id);
    if (!produto) throw new NotFoundException("Produto não encontrado");
    return produto;
  }
}` }],
      result: "GET /produtos/1 → 200 {\"id\":1,\"nome\":\"Caderno\"}\nGET /produtos/9 → 404\nGET /produtos/abc → 400",
      explanation: "`ParseIntPipe` recusa `abc` antes de o método rodar. Em um projeto real, a lista viria de um serviço.",
    },
    commonMistake: {
      title: "Declarar a rota com parâmetro antes da fixa",
      description: "As rotas são testadas na ordem em que aparecem. Se `:id` vier antes de `promocoes`, o texto “promocoes” será tratado como um id. Declare primeiro as rotas fixas.",
    },
    related: ["modulos-do-nestjs", "injecao-de-dependencia", "http"],
  },
  "modulos-do-nestjs": {
    slug: "modulos-do-nestjs",
    title: "Módulos do NestJS",
    domain: "back-end",
    track: "nestjs",
    aliases: ["@Module", "Módulo NestJS"],
    keywords: ["controllers", "providers", "imports", "exports", "organização"],
    summary: "Classes que agrupam controladores e provedores de um mesmo assunto e definem o que é público.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "AppModule", detail: "Importa os módulos da aplicação." },
        { title: "PedidosModule", detail: "Importa `EstoqueModule`." },
        { title: "EstoqueModule", detail: "Exporta `EstoqueService`." },
      ],
    },
    visualCaption: "Só o que está em exports pode ser usado por outro módulo.",
    whatItIs: ["Um módulo é uma classe com o decorador `@Module`. Ele declara os controladores, que recebem requisições, os provedores, que contêm a lógica, e as dependências de outros módulos."],
    problem: ["Conforme a aplicação cresce, qualquer arquivo pode importar qualquer outro, e as partes ficam presas entre si. Módulos criam fronteiras explícitas."],
    howItWorks: [
      "`controllers` lista as classes que tratam rotas.",
      "`providers` lista as classes que o Nest pode criar e injetar.",
      "`exports` escolhe quais provedores ficam disponíveis fora do módulo.",
      "`imports` traz os provedores exportados por outros módulos.",
    ],
    whenToUse: ["Separar a aplicação por assunto: pedidos, clientes, estoque.", "Compartilhar um serviço sem expor os detalhes internos."],
    limitations: ["Em projetos muito pequenos, é cerimônia a mais.", "Dependências circulares entre módulos indicam fronteiras mal definidas.", "Módulos globais escondem dependências e devem ser exceção."],
    example: {
      intro: "Um módulo com um controlador e um serviço exportado.",
      samples: [{ language: "TypeScript", external: true, code: `import { Controller, Get, Injectable, Module } from "@nestjs/common";

@Injectable()
export class EstoqueService {
  listar() {
    return [{ item: "caderno", quantidade: 12 }];
  }
}

@Controller("estoque")
export class EstoqueController {
  constructor(private readonly estoque: EstoqueService) {}

  @Get()
  listar() {
    return this.estoque.listar();
  }
}

@Module({
  controllers: [EstoqueController],
  providers: [EstoqueService],
  exports: [EstoqueService],
})
export class EstoqueModule {}` }],
      result: "GET /estoque → 200\n[{\"item\":\"caderno\",\"quantidade\":12}]",
      explanation: "O Nest cria o serviço e o entrega ao controlador. Outro módulo que importe `EstoqueModule` também poderá usar `EstoqueService`.",
    },
    commonMistake: {
      title: "Declarar o mesmo serviço em dois módulos",
      description: "Repetir `EstoqueService` em `providers` de outro módulo cria uma segunda instância, com estado separado. Exporte-o no módulo de origem e importe o módulo.",
    },
    related: ["injecao-de-dependencia", "arquitetura-em-camadas", "modulos-es"],
  },
  "injecao-de-dependencia": {
    slug: "injecao-de-dependencia",
    title: "Injeção de dependência",
    domain: "back-end",
    track: "nestjs",
    aliases: ["DI", "Dependency injection", "IoC", "Inversão de controle"],
    keywords: ["construtor", "provider", "teste", "acoplamento", "container"],
    summary: "Técnica em que um objeto recebe prontas as dependências de que precisa, em vez de criá-las.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Sem injeção", items: ["O serviço cria o próprio e-mail.", "O teste envia mensagens de verdade."] },
        { title: "Com injeção", items: ["O serviço recebe quem envia.", "O teste entrega uma versão falsa."] },
      ],
    },
    visualCaption: "Quem usa a dependência deixa de decidir qual implementação será usada.",
    whatItIs: ["Injetar uma dependência é passá-la de fora, em geral pelo construtor. Não exige framework. O NestJS tem um contêiner que cria os objetos e os entrega automaticamente."],
    problem: ["Se uma classe cria a própria conexão ou o próprio cliente de e-mail, fica presa a eles. Testá-la exige o sistema real, e trocar a implementação exige alterá-la."],
    howItWorks: [
      "A classe declara no construtor do que precisa.",
      "No Nest, `@Injectable()` permite que o contêiner gerencie a classe.",
      "O contêiner lê os tipos do construtor e cria as dependências na ordem correta.",
      "Por padrão, cada provedor tem uma única instância, reutilizada na aplicação.",
    ],
    whenToUse: ["Dependências externas: banco, e-mail, relógio, outras APIs.", "Classes que precisam ser testadas isoladamente."],
    limitations: ["Interfaces do TypeScript não existem na execução. Para injetá-las no Nest, é preciso um token, como um texto ou símbolo.", "Muitos parâmetros no construtor sugerem que a classe faz coisas demais.", "Funções puras não precisam ser injetadas."],
    example: {
      intro: "A mesma ideia sem framework: o teste entrega um envio falso.",
      samples: [{ language: "TypeScript", code: `interface Mensageiro {
  enviar(destino: string, texto: string): void;
}

class Cadastro {
  constructor(private readonly mensageiro: Mensageiro) {}

  registrar(email: string): void {
    this.mensageiro.enviar(email, "Boas-vindas!");
  }
}

const enviados: string[] = [];
const falso: Mensageiro = {
  enviar: (destino, texto) => enviados.push(\`\${destino}: \${texto}\`),
};

new Cadastro(falso).registrar("ana@exemplo.com");
console.log(enviados[0]);` }],
      result: "ana@exemplo.com: Boas-vindas!",
      explanation: "`Cadastro` não sabe se a mensagem foi enviada ou apenas guardada em um array. No Nest, a criação de `Cadastro` ficaria a cargo do contêiner.",
    },
    commonMistake: {
      title: "Criar a dependência dentro do método",
      description: "Com `new` no meio da regra de negócio, a dependência fica escondida e não pode ser substituída no teste.",
      sample: { language: "TypeScript", code: `registrar(email: string) {
  new ServicoDeEmail().enviar(email, "Boas-vindas!");
}` },
    },
    related: ["modulos-do-nestjs", "strategy", "programacao-orientada-a-objetos"],
  },
  "validacao-com-dto": {
    slug: "validacao-com-dto",
    title: "Validação com DTO",
    domain: "back-end",
    track: "nestjs",
    aliases: ["DTO", "Data Transfer Object", "ValidationPipe", "class-validator"],
    keywords: ["entrada", "pipe", "requisição", "400", "segurança"],
    summary: "Um DTO descreve o formato dos dados recebidos, e a validação recusa o que não corresponde.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Corpo recebido", detail: "Dados ainda não confiáveis." },
        { title: "ValidationPipe", detail: "Compara com as regras do DTO." },
        { title: "Controlador", detail: "Só roda se tudo estiver válido." },
      ],
    },
    visualCaption: "Uma entrada inválida recebe 400 antes de chegar à regra de negócio.",
    whatItIs: ["DTO, ou Data Transfer Object, é um objeto que define os dados trocados entre partes do sistema. No NestJS, costuma ser uma classe com decoradores do pacote `class-validator`, aplicados pelo `ValidationPipe`."],
    problem: ["Os tipos do TypeScript somem na execução, e qualquer pessoa pode enviar qualquer JSON. Sem validação, dados inválidos chegam ao banco ou causam erros difíceis de rastrear."],
    howItWorks: [
      "A classe declara os campos e suas regras, como `@IsEmail()`.",
      "O `ValidationPipe`, em geral registrado para toda a aplicação, valida o corpo.",
      "Com `whitelist: true`, campos sem regra são removidos.",
      "Se algo falhar, o Nest responde 400 com a lista de problemas.",
    ],
    whenToUse: ["Em toda rota que recebe corpo, parâmetros ou filtros.", "Para documentar o contrato da API."],
    limitations: ["Valida formato, não regra de negócio. “E-mail já cadastrado” precisa consultar o banco.", "Interfaces não servem, porque não existem na execução. Use classes.", "Objetos aninhados exigem `@ValidateNested()` e `@Type()`."],
    example: {
      intro: "Uma rota de cadastro que exige e-mail válido e senha com ao menos oito caracteres.",
      samples: [{ language: "TypeScript", external: true, code: `import { Body, Controller, Post } from "@nestjs/common";
import { IsEmail, MinLength } from "class-validator";

export class CriarUsuarioDto {
  @IsEmail()
  email!: string;

  @MinLength(8)
  senha!: string;
}

@Controller("usuarios")
export class UsuariosController {
  @Post()
  criar(@Body() dados: CriarUsuarioDto) {
    return { email: dados.email };
  }
}

// Na inicialização:
// app.useGlobalPipes(new ValidationPipe({ whitelist: true }));` }],
      result: "POST /usuarios {\"email\":\"ana\",\"senha\":\"123\"} → 400\nPOST /usuarios {\"email\":\"ana@exemplo.com\",\"senha\":\"segredo123\"} → 201",
      explanation: "No primeiro caso, o método `criar` nem é executado. A resposta de sucesso devolve só o e-mail, nunca a senha.",
    },
    commonMistake: {
      title: "Aceitar campos a mais",
      description: "Sem `whitelist`, alguém pode enviar `\"admin\": true` e, se o objeto for salvo como veio, ganhar privilégios. Ative a opção e copie só os campos esperados.",
    },
    related: ["tipagem-estrutural", "http", "modulos-do-nestjs"],
  },
} satisfies ConceptMap;

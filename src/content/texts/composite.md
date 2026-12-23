## Definição

> [!definicao]
>
> O **Composite** (Composto) é um padrão usado para organizar objetos em uma estrutura de “árvore” (hierarquia de partes e todo) e permitir que o sistema trate elementos individuais e grupos complexos de elementos exatamente da mesma maneira.

> [!analogia] A analogia da caixa de encomenda
>
> Imagine que você trabalha em uma transportadora e precisa calcular o peso total de um pacote. Esse pacote é uma caixa grande. Dentro dela, há produtos soltos (como um livro) e outras caixas menores fechadas, que por sua vez contêm mais produtos.
>
> Se você fosse fazer isso manualmente, teria que abrir cada caixa menor, separar o que é produto do que é outra caixa, abrir as subcaixas, pesar item por item e somar tudo.

---

Com o padrão Composite, você simplesmente olha para a caixa principal e diz: “Qual é o seu peso?”. A caixa grande repassa a pergunta para tudo o que tem dentro; as caixas menores repassam para os itens delas. Cada elemento devolve o seu peso, a soma vai subindo, e a caixa principal te entrega o resultado pronto.

Para você, não importa se está pesando um livro sozinho ou uma caixa com 50 coisas dentro: a pergunta é sempre a mesma.

Na programação, isso é muito usado para estruturar menus, sistemas de arquivos (pastas e documentos) ou telas de aplicativos. Se você der o comando `.ocultar()`, não importa para o que você está apontando:

- **Folha da árvore:** um simples botão isolado.
- **Galho da árvore:** um painel inteiro contendo 20 outros elementos e subpainéis.

O padrão garante que o comando se espalhe em cascata por todos os itens daquele grupo automaticamente, sem você precisar vasculhar um por um.

> [!sim] Por que ele é útil?
>
> - **Tratamento uniforme:** o seu código principal fica “cego” para a diferença entre um objeto simples e um agrupamento complexo. Ele aciona ambos usando o mesmo comando, eliminando a necessidade de escrever dezenas de verificações (os famosos `if/else`) para saber com que tipo de estrutura está lidando.
> - **Domina estruturas ramificadas:** é a arquitetura definitiva para lidar com qualquer dado que funcione no esquema de “pastas e subpastas” ou “peças menores compondo uma peça gigante”.
> - **Expansão infinita:** você pode colocar caixas dentro de caixas dentro de caixas até o infinito. O código continua funcionando perfeitamente sem precisar ser reescrito, pois a regra de repassar o comando adiante já está estabelecida em todos os níveis.

## Código de exemplo

O **Composite** permite tratar objetos simples e grupos de objetos pela mesma interface. Aqui, `FileNode` (arquivo) é a folha e `FolderNode` (pasta) é o composite.

- **Contrato comum:** `node.interface.ts`
- **Folha:** `file-node.ts`
- **Composite:** `folder-node.ts`
- **Serviço NestJS:** `file-system.service.ts`
- **Cliente:** `file-system.controller.ts`
- **Módulo:** `file-system.module.ts`

```ts node.interface.ts
export interface Node {
  getSize(): number;
}
```

```ts file-node.ts
import { Node } from './node.interface';

export class FileNode implements Node {
  constructor(
    public readonly name: string,
    private readonly size: number,
  ) {}

  getSize(): number {
    return this.size;
  }
}
```

```ts folder-node.ts
import { Node } from './node.interface';

export class FolderNode implements Node {
  private readonly children: Node[] = [];

  constructor(public readonly name: string) {}

  add(node: Node): this {
    this.children.push(node);
    return this;
  }

  getSize(): number {
    return this.children.reduce(
      (total, node) => total + node.getSize(),
      0,
    );
  }
}
```

```ts file-system.service.ts
import { Injectable } from '@nestjs/common';
import { FileNode } from './file-node';
import { FolderNode } from './folder-node';

@Injectable()
export class FileSystemService {
  createTree(): FolderNode {
    const root = new FolderNode('projeto');

    const src = new FolderNode('src')
      .add(new FileNode('main.ts', 100))
      .add(new FileNode('app.module.ts', 200));

    root
      .add(src)
      .add(new FileNode('README.md', 50));

    return root;
  }
}
```

```ts file-system.controller.ts
import { Controller, Get } from '@nestjs/common';
import { FileSystemService } from './file-system.service';

@Controller('filesystem')
export class FileSystemController {
  constructor(
    private readonly fileSystem: FileSystemService,
  ) {}

  @Get('size')
  getSize() {
    const root = this.fileSystem.createTree();

    return {
      size: root.getSize(),
    };
  }
}
```

```ts file-system.module.ts
import { Module } from '@nestjs/common';
import { FileSystemController } from './file-system.controller';
import { FileSystemService } from './file-system.service';

@Module({
  controllers: [FileSystemController],
  providers: [FileSystemService],
})
export class FileSystemModule {}
```


### A essência do Composite

```ts
const file: Node = new FileNode('README.md', 50);
const folder: Node = new FolderNode('projeto').add(file);

file.getSize();
folder.getSize();
```

O cliente usa `getSize()` da mesma forma para arquivo ou pasta. A pasta apenas percorre os filhos e soma os tamanhos, porque até uma árvore de objetos pode ser organizada melhor que muito projeto corporativo.

## Animação de exemplo

```animacao
composite
```

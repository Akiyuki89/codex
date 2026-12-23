> [!definicao]
>
> Os **Padrões Estruturais** (Structural Patterns) são estratégias focadas em **como montar e conectar** objetos e classes para formar estruturas maiores e mais complexas.

Se os [padrões criacionais](/conceitos/introducao-aos-padroes-criacionais) (que vimos antes) focam em *fabricar* as peças, os estruturais focam em *encaixar* essas peças de forma inteligente para que elas trabalhem juntas de forma eficiente e sem quebrar o sistema.

## A analogia do robô de Lego e dos adaptadores

Imagine que você está construindo um robô gigante de Lego. No meio do projeto, você ganha um braço robótico muito legal, mas ele é de outra marca (tipo Playmobil) e o encaixe é completamente diferente. Além disso, o sistema de fios por dentro do robô está uma bagunça assustadora.

```animacao
robo-de-lego
```

> [!sim] Os padrões estruturais são as soluções para esses problemas de montagem.
>
> Eles são o “adaptador” que você cria para que o braço do Playmobil encaixe perfeitamente no corpo do Lego.
>
> Eles também são a “carcaça” de plástico que você coloca por cima do robô para esconder todos aqueles fios feios, deixando do lado de fora apenas um controle remoto simples com dois botões para o usuário apertar.

Na programação, quando o seu software começa a crescer e você precisa fazer com que diferentes bibliotecas, sistemas antigos e códigos novos conversem entre si, os padrões estruturais organizam essa bagunça.

## Por que eles são úteis?

- **Salvam o código incompatível:** permitem que duas partes do sistema que “falam línguas diferentes” consigam trabalhar juntas sem que você precise reescrever o código de nenhuma delas (como o padrão [Adapter](/conceitos/adapter)).
- **Simplificam o caos:** escondem um subsistema gigantesco e complexo atrás de um “painel de controle” muito simples, facilitando a vida de quem vai usar o código (como o padrão [Facade](/conceitos/facade)).
- **Crescimento flexível:** permitem que você adicione novas funcionalidades a um objeto sem criar uma árvore infinita e engessada de subclasses (como o padrão [Decorator](/conceitos/decorator)).

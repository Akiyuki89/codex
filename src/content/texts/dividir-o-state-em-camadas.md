> [!definicao]
>
> **Dividir em camadas** é ter vários projetos pequenos, cada um com o seu estado, em vez de um gigante. A rede em um, o banco em outro, a aplicação em outro.

> [!analogia] Os disjuntores da casa
>
> Se a casa tivesse um disjuntor só, trocar a lâmpada da sala desligaria a **geladeira**. Com um por cômodo, você mexe em um e o resto continua ligado.

```animacao
disjuntor-por-comodo-terraform
```

## Os sinais de que passou da hora

- O `plan` demora mais que um café.
- Mudar uma etiqueta no site exige permissão para mexer no banco.
- Duas pessoas esperam a [trava](/conceitos/trava-do-state) o tempo todo.
- Dá medo.

## Um desenho comum

| Camada | O que tem | Muda | Quem cuida |
| --- | --- | --- | --- |
| **1. Fundação** | Contas, bucket do estado, usuários | Quase nunca | Plataforma |
| **2. Rede** | VPC, sub-redes, DNS | Uma vez por trimestre | Plataforma |
| **3. Dados** | Bancos, filas, buckets | Uma vez por mês | Plataforma e time |
| **4. Aplicação** | Serviços, balanceador | Todo dia | Time |

**A ordem**

```fluxo
Fundação
Rede
Dados
Aplicação
```

Cada uma lê o que precisa **da de baixo**, e nunca da de cima.

## A diferença no tempo

Para medir, criei um projeto com 1.500 peças pequenas e outro com 50:

```text tempo de um terraform plan sem mudanças
grande   0,71 s
pequeno  0,04 s
```

Aqui não há nuvem: é só o Terraform fazendo contas. Em um projeto de verdade, cada peça ainda é **uma pergunta** pela internet, e 1.500 delas viram minutos.

## Onde cortar

```ramos
Devem ficar juntos?
Nascem e morrem juntos -> Mesmo estado
Mudam em ritmos diferentes -> Separe
Times diferentes cuidam -> Separe
Um tem dados, o outro pode ser recriado -> Separe
```

## Dividir um projeto que já existe

1. Escolha uma fatia, como a rede.
2. Projeto novo: escreva os blocos e [importe](/conceitos/importar-recursos-no-terraform).
3. Projeto antigo: troque por blocos [`removed`](/conceitos/blocos-moved-e-removed) sem destruir.
4. Os dois planos precisam ficar vazios.

> [!sim] Comece com duas
>
> Dados de um lado, aplicação do outro. Já protege o que não se pode perder.

> [!nao] Dividir demais
>
> Trinta estados para um site pequeno: cada mudança vira uma procissão de `apply`. Se dois projetos **sempre** mudam juntos, eram um só.

> [!atencao] Raio da explosão
>
> É a tradução de *blast radius*: tudo que um erro consegue alcançar. Antes de aplicar, pergunte qual é o seu.

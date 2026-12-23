## Definição

> [!definicao]
>
> **MLOps** reúne práticas para **colocar modelos de machine learning em produção** e mantê-los funcionando bem com o tempo.

## Como funciona

Além do código, é preciso cuidar dos **dados** e do **modelo**:

```fluxo
Preparar e versionar os dados
Treinar e registrar o modelo
Avaliar antes de publicar
Publicar aos poucos
Monitorar os acertos
Treinar de novo quando piorar
```

Um modelo pode piorar sem nenhum erro no código, porque o mundo mudou. Isso se chama **drift**.

## Exemplo

Um modelo detecta fraudes com 92% de acerto. Meses depois, os golpes mudam e ele cai para 78%. O monitoramento avisa, e o time treina uma nova versão com dados recentes.

## Quando usar

> [!sim] Use quando
>
> Um modelo influencia decisões reais e precisa ser atualizado.

> [!nao] Erro comum
>
> Publicar o modelo e esquecer. Sem acompanhamento, ele erra em silêncio.

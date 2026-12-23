## documentos-e-colecoes
- O documento parece um JSON, tem um `_id` e fica em uma coleção.
- Documentos da mesma coleção podem ter campos diferentes. Regras de validação evitam tipos trocados.
- Para mudar um campo, use `$set`. Substituir o documento apaga o resto.

## modelagem-de-documentos
- Incorpore o que é lido junto e tem tamanho limitado. Referencie o que cresce ou vive sozinho.
- Não mantenha uma lista que cresce para sempre: o documento tem limite de 16 MB.
- Dado copiado precisa de alguém que o atualize.

## pipeline-de-agregacao
- É uma lista de etapas: cada uma recebe documentos e entrega o resultado à próxima.
- Filtre no começo, com `$match`, para processar menos.
- `$lookup` toda hora sugere repensar o modelo.

## replica-set
- Vários servidores com os mesmos dados: o primário recebe as escritas, e os secundários copiam.
- Se o primário cai, os outros elegem um novo. Use um número ímpar de votantes.
- Réplica não é backup, e ler de um secundário pode trazer dado atrasado.

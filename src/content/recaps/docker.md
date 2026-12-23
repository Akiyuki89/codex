## conteineres
- São processos isolados, criados a partir de uma imagem com tudo de que a aplicação precisa.
- Usam o kernel do hospedeiro: iniciam rápido e isolam menos que uma máquina virtual.
- O que é gravado dentro some com o contêiner. Use volumes.

## camadas-de-imagem
- Cada instrução que muda arquivos cria uma camada, que pode ser reaproveitada.
- Copie e instale as dependências antes do código, para aproveitar o cache.
- Apagar um segredo depois não adianta: ele continua na camada anterior.

## docker-compose
- Um arquivo descreve serviços, redes e volumes, e um comando sobe tudo.
- Entre contêineres, use o nome do serviço, e não `localhost`.
- `depends_on` simples espera o contêiner iniciar, não o serviço ficar pronto.

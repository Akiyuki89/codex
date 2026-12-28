## tipos-basicos
- A anotação vem depois do nome, como em `nome: string`. Muitas vezes, o TypeScript descobre o tipo sozinho.
- Os tipos somem na execução: não validam o que vem de fora.
- `any` desliga a verificação. Não o use para calar um erro.

## tipagem-estrutural
- Um valor é aceito pelo formato, e não pelo nome do tipo.
- `as` não confere nada. Dados externos precisam de validação de verdade.
- Prefira `unknown` a `any`: ele obriga a verificar antes de usar.

## generics
- São tipos que recebem outros tipos. O código é escrito uma vez, e a informação do tipo não se perde.
- Se o parâmetro de tipo aparece uma vez só na assinatura, provavelmente é desnecessário.

## unioes-discriminadas
- Um campo literal em comum, como `status`, diz qual dos formatos o valor tem.
- Ao conferir esse campo, o TypeScript libera só as propriedades daquele caso.
- É melhor que um tipo cheio de campos opcionais, que aceita combinações impossíveis.

## motor-de-frete-em-typescript
- O preço do frete vem de uma tabela em JSON, que muda sem publicar o programa de novo.
- Cinco perigos guiam o desenho: regra sem sentido, dado de fora, contrato que diverge, rede que falha e volume.
- Servidor, cliente e tipos saem da mesma lista de rotas.
- Na medição final, a tabela compilada cotou mais de quatro vezes mais pacotes por segundo.

## motor-de-frete-em-typescript-arquitetura
- O domínio calcula preço e move o envio sem saber que existe rede ou banco.
- Os casos de uso têm exatamente a forma do contrato, e esquecer um deles impede a compilação.
- Quem quer guardar envios só precisa ter as três funções da porta, sem herdar de ninguém.
- Uma tabela nova com defeito é recusada, e a antiga continua valendo.

## motor-de-frete-em-typescript-regras
- Gramas e centavos são números com marcas diferentes, e trocar um pelo outro não compila.
- O tipo da condição é gerado a partir dos campos do pacote, sem lista repetida.
- Cada efeito carrega só os dados que ele usa.
- Testes de tipo provam que o errado continua proibido depois da próxima mudança.

## motor-de-frete-em-typescript-calculo
- A primeira versão é a definição da regra, e continua no projeto como referência.
- A segunda responde uma vez só tudo o que depende apenas do estado de destino.
- O peso é achado cortando a lista de faixas ao meio, e não uma por uma.
- O caso impossível tem tipo never, e um caso esquecido vira erro de compilação.

## motor-de-frete-em-typescript-fronteira
- O que vem de fora tem tipo unknown até um esquema dizer o contrário.
- O tipo é deduzido do esquema, então não há duas listas de campos para manter iguais.
- A palavra satisfies confere o esquema contra o tipo do domínio.
- Um campo a mais também é erro, porque costuma ser nome digitado errado.

## motor-de-frete-em-typescript-contrato
- As rotas são um objeto comum, e os tipos são calculados a partir dele.
- O compilador lê o caminho e descobre que ele pede um parâmetro chamado id.
- O cliente só repete sozinho as rotas marcadas como repetíveis.
- Toda falha volta como valor, e esquecer de olhar para ela não compila.

## motor-de-frete-em-typescript-envios
- Um envio entregue sempre tem a data e o nome de quem recebeu, porque o tipo exige.
- As passagens permitidas ficam numa tabela, e o que não está nela não acontece.
- O banco garante um envio por pedido, mesmo quando o cliente repete.
- Ler, decidir e gravar acontecem sem ninguém no meio.

## motor-de-frete-em-typescript-desempenho-e-entrega
- As duas versões recebem os mesmos pacotes e precisam chegar à mesma soma.
- Compilar a tabela rendeu cerca de quatro vezes e meia.
- Mandar mil pacotes por pedido rendeu mais de setenta vezes, sem mexer na conta.
- Conferir os tipos do projeto inteiro leva menos de meio segundo.

## sintaxe-do-python
- O recuo das linhas define os blocos. Variáveis não são declaradas, e funções usam `def`.
- Os tipos são conferidos na execução. Anotações e um verificador adiantam os erros.
- Não use uma lista como valor padrão de parâmetro: ela é compartilhada entre as chamadas.

## listas-e-dicionarios
- A lista guarda itens em ordem. O dicionário encontra o valor pela chave.
- `b = a` não copia a lista. Use `a.copy()`.
- A compreensão cria uma lista em uma linha. Se tiver muitas condições, use um laço.

## geradores-em-python
- Uma função com `yield` entrega um valor por vez, só quando alguém pede.
- Economiza memória em sequências grandes.
- Só pode ser percorrido uma vez, e não tem tamanho nem índice.

## gastos-em-python
- O programa baixa extratos de vários bancos, limpa, organiza e aponta compras suspeitas.
- Cinco perigos guiam o desenho: volume, sujeira, conexão que cai, conta demorada e costume mal medido.
- Dez milhões de linhas passaram com menos de 500 MB, somando todos os processos.
- Os extratos são inventados, com um gabarito que diz o que há de estranho neles.

## gastos-em-python-arquitetura
- O domínio não importa rede, arquivo nem processo: só diz o que é uma compra e o que é estranho.
- Protocol descreve uma porta sem obrigar ninguém a herdar dela.
- O caso de uso escreve a ordem dos passos e segue em frente quando um extrato falha.
- principal.py é o único arquivo que conhece todas as peças.

## gastos-em-python-limpeza
- O gerador lê o arquivo comprimido e entrega uma compra por vez, sem guardar as anteriores.
- Valor ambíguo é recusado, porque adivinhar dinheiro cria erro que ninguém percebe.
- Acima de 5% de linhas ruins, o extrato inteiro é recusado: o formato deve ter mudado.
- Guardar a conversão de cada dia evita refazer a parte mais lenta da leitura.

## gastos-em-python-suspeitas
- O salto compara cada compra com a mediana da pessoa naquela loja ou naquele tipo de loja.
- A mediana quase não se mexe quando aparecem valores absurdos, e a média se mexe muito.
- Cobrança repetida e rajada olham o relógio, e não o valor.
- Cada regra é uma função solta, e juntar outra é acrescentar um nome à lista.

## gastos-em-python-busca
- Esperar a rede não ocupa o processador, então uma thread só cuida de vários downloads.
- O semáforo limita quantos downloads andam juntos, por respeito ao banco e à sua conexão.
- Se a conexão cai, o pedido seguinte leva Range e continua do ponto em que parou.
- Texto que veio de fora é escapado antes de entrar na página.

## gastos-em-python-processos
- Todas as compras de um cartão caem na mesma gaveta, venham do banco que vierem.
- Cada processo trabalha com uma gaveta por vez, e a memória depende da maior delas.
- Processos usam vários núcleos, e o preço é copiar o que vai e volta entre eles.
- Uma pasta de extrato só ganha o nome definitivo quando está completa.

## gastos-em-python-desempenho
- As duas versões usam as mesmas regras e acham as mesmas estranhezas.
- Metade do tempo da versão ingênua vai para interpretar datas.
- A memória do projeto cresce com a gaveta mais cheia, e não com o total de linhas.
- Oito processos não foram o dobro de quatro, porque há trabalho que não se divide.

## gastos-em-python-testes-e-entrega
- O teste sobe um servidor de verdade que corta o arquivo no meio de propósito.
- Um golpe dividido em dois bancos prova que as gavetas juntam o que estava separado.
- O pyproject.toml transforma a pasta num comando instalado com pip.
- O código de saída avisa o agendador quando algum extrato ficou de fora.

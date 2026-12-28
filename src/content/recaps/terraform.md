## infraestrutura-como-codigo
- Você declara o resultado, e a ferramenta cria servidores, redes e bancos.
- Leia o `plan` antes do `apply`: algumas mudanças destroem e recriam o recurso.
- Mudança feita à mão no painel só aparece no próximo plano.

## estado-do-terraform
- O estado liga cada recurso do código ao recurso real.
- Pode conter senhas: não vai para o Git. Guarde em um backend remoto, com trava e acesso restrito.
- Não edite o arquivo à mão. Use os comandos `terraform state`.

## fundacao-com-terraform
- O projeto descreve a infraestrutura de uma empresa em três camadas, com dois ambientes.
- Cinco perigos guiam o desenho: erro que se espalha, dado apagado, porta aberta, duas pessoas ao mesmo tempo e plano lento.
- Nada foi criado numa conta de verdade: usamos provedor simulado e um emulador da AWS no próprio computador.
- Dividir o estado cortou os pedidos à nuvem de 2.101 para 141 em cada plano.

## fundacao-com-terraform-arquitetura
- O módulo diz como se constrói e não sabe em que ambiente está.
- A camada é o único lugar que conhece o estado, o provedor e o ambiente.
- Uma camada lê da outra só o contrato publicado, e nunca o estado inteiro.
- O contrato tem número de versão, e quem não entende a versão se recusa a trabalhar.

## fundacao-com-terraform-rede
- Cada zona recebe um número fixo, e é ele que escolhe os endereços.
- As sub-redes de dados não têm rota para a internet, nem de saída.
- O contrato recusa uma zona só, número repetido e faixa pequena, antes de criar qualquer coisa.
- Os testes usam provedor simulado e rodam em pouco mais de um segundo.

## fundacao-com-terraform-dados
- Banco e arquivos ficam numa camada própria, porque são o que não dá para refazer.
- A senha é criada e trocada pela AWS, e o estado guarda só o endereço dela.
- São quatro travas contra apagar, e cada uma cobre a falha da outra.
- O contrato publica a porta, o endereço e o porteiro do banco, sem publicar segredo.

## fundacao-com-terraform-aplicacao
- Só o balanceador aparece na internet, e só na porta 443.
- A regra de entrada no banco pertence à aplicação, e some junto com ela.
- Há dois papéis: um para ligar o contêiner e outro para o programa.
- A imagem entra pelo digest, para que a versão testada seja a que vai ao ar.

## fundacao-com-terraform-mudancas
- Mudar o nome no código, sem aviso, manda apagar o recurso e criar outro.
- O bloco moved diz que é o mesmo recurso com outro nome.
- O bloco import adota o que já existe, e o removed solta sem destruir.
- Uma política em Rego lê o plano e recusa o que apaga dados ou abre portas.

## fundacao-com-terraform-desempenho
- Quase todo o tempo de um plano é gasto perguntando à nuvem como cada recurso está.
- Com 900 recursos, foram 2.101 pedidos para mudar uma linha. No estado de um time, 141.
- O número de pedidos vale mais que os segundos, porque não depende da máquina nem da rede.
- Pular a conferência é rápido, e deixa de mostrar o que alguém mudou à mão.

## fundacao-com-terraform-testes-e-entrega
- Os testes com provedor simulado provam a conta, as recusas e a mudança de nome sem recriar.
- O emulador prova que as camadas se encontram, que a trava funciona e que a senha não vaza.
- A esteira entra na AWS com um crachá de poucos minutos, sem chave guardada.
- O que só uma conta de verdade prova está numa lista, à vista.

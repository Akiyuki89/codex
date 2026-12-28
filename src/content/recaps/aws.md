## iam-na-aws
- Define quem pode fazer o quê, e em quais recursos, por políticas em JSON.
- Dê só o necessário: liberar tudo “para funcionar” costuma ficar para sempre.
- Prefira funções (roles), com credenciais temporárias, a chaves fixas.

## aws-lambda
- Executa uma função em resposta a eventos, sem servidor para administrar.
- O mesmo evento pode chegar mais de uma vez: a função precisa ser idempotente.
- Dura no máximo 15 minutos, tem partida a frio, e o ambiente é temporário.

## amazon-s3
- Guarda arquivos como objetos, cada um com uma chave, dentro de buckets.
- Mantenha o bucket privado e entregue o arquivo por uma URL assinada.
- Não é um disco nem um banco: alterar um trecho exige enviar o objeto de novo.

## galeria-de-fotos-na-aws
- O projeto guarda álbuns de família e reage a cada foto que chega, sem nenhum servidor ligado à espera.
- Cinco perigos guiam o desenho: envio pesado, aviso repetido, foto estragada, foto exposta e conta alta.
- Nada foi criado numa conta de verdade: usamos provedor simulado e um emulador no próprio computador.
- Uma página com 50 fotos caiu de 92 MB para menos de 1 MB.

## galeria-de-fotos-na-aws-arquitetura
- O domínio diz o que é uma foto e os três estados em que ela pode estar.
- Os casos de uso falam com quatro portas: armazém, catálogo, estúdio e vitrine.
- A Lambda é só uma casca: traduz o evento da AWS e chama o caso de uso.
- Erro definitivo e erro passageiro são coisas diferentes, e a regra sabe separar os dois.

## galeria-de-fotos-na-aws-envio
- A API entrega um formulário assinado: um arquivo, um nome, um tipo, 25 MB no máximo e cinco minutos.
- Quem é a pessoa vem do crachá conferido na entrada, e nunca do corpo do pedido.
- O endereço da foto é escolhido pelo servidor, então ninguém grava por cima da foto de outro.
- O navegador só pode enviar a partir do endereço do seu site.

## galeria-de-fotos-na-aws-fila
- A fila entre o S3 e a função absorve picos e guarda o que ainda não foi feito.
- A AWS promete entregar o aviso pelo menos uma vez. Às vezes são duas.
- Quem decide o vencedor é uma gravação com condição: só muda se ainda estava esperando.
- Uma foto com problema volta sozinha para a fila, sem arrastar as vizinhas do lote.

## galeria-de-fotos-na-aws-reducao
- A original é aberta uma vez, já encolhendo, e a miniatura sai da cópia média.
- As cópias saem sem os dados escondidos da foto, inclusive o lugar onde ela foi tirada.
- Um arquivo minúsculo pode se declarar gigante, e a função se recusa a abri-lo.
- Cada função tem o próprio papel, só com as ações que usa.

## galeria-de-fotos-na-aws-vitrine
- A tabela é organizada pela pergunta: todas as fotos deste álbum, da mais nova para a mais antiga.
- Uma assinatura vale para o álbum inteiro, em vez de uma para cada foto.
- O endereço se repete dentro da mesma hora, e o navegador aproveita o que já baixou.
- O balde só responde à vitrine, e a vitrine só responde a quem tem assinatura.

## galeria-de-fotos-na-aws-desempenho
- A página do álbum ficou 138 vezes mais leve, e isso decide a conta inteira.
- Reduzir a foto abrindo uma vez só gastou 137 ms de processador, contra 234 ms.
- Com falhas e avisos repetidos, a versão cuidadosa não refez nenhuma redução.
- Pela lista oficial, 100 mil fotos por mês sairiam por US$ 61, contra US$ 1.190 entregando as originais.

## galeria-de-fotos-na-aws-testes-e-entrega
- Dezoito testes conferem a regra e as funções em poucos segundos, sem rede.
- Cinco testes percorrem o caminho inteiro no emulador, com falha e repetição provocadas.
- Sete testes do Terraform guardam as linhas que ninguém nota quando somem.
- O que só a nuvem prova está numa lista, para fazer na conta de treino.

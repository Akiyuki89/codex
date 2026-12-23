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

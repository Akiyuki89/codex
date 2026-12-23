## protocol-buffers
- Um arquivo `.proto` define mensagens e serviços e gera código para várias linguagens.
- O que viaja é o número do campo, e não o nome. Nunca reaproveite o número de um campo removido.
- Campo ausente chega com o valor padrão, como 0 ou texto vazio.

## chamadas-grpc
- Chama um método de outro serviço como se fosse local, sobre HTTP/2.
- Defina sempre um prazo (deadline).
- Navegadores precisam do gRPC-Web. Para uma API pública, HTTP com JSON é mais fácil de adotar.

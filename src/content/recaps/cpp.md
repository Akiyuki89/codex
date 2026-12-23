## compilacao-em-cpp
- O compilador traduz cada arquivo e confere os tipos. O ligador junta tudo em um programa.
- Dê sempre um valor inicial às variáveis: ler uma sem valor é comportamento indefinido.
- Ligue os avisos do compilador.

## referencias-e-ponteiros
- A referência é um apelido para uma variável que existe. O ponteiro guarda um endereço e pode ser nulo.
- Nunca devolva referência a uma variável local: ela some ao fim da função.
- Para tipos pequenos, como `int`, copiar é simples e barato.

## raii-em-cpp
- O objeto obtém o recurso ao nascer e o libera ao sair de cena.
- Comece por `unique_ptr`, com um só dono. Use `shared_ptr` só se houver vários donos de verdade.
- Dois `shared_ptr` que se apontam nunca são liberados. Use `weak_ptr` em um dos lados.

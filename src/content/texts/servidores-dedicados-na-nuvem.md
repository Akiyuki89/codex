> [!definicao]
>
> Um **servidor dedicado** é um programa que só roda a partida. Não abre janela, não toca som, não desenha. Ele fica em um computador alugado, perto dos jogadores, e dezenas de cópias rodam lado a lado, cada uma com a sua partida.

> [!analogia] O salão de festas
>
> Quem aluga um salão por hora não monta a festa: oferece **a sala vazia**, luz e mesas. Entra um grupo, faz o aniversário e vai embora. Limpa-se, entra o próximo. Se uma festa vira bagunça, a do lado nem percebe. E ninguém apaga a luz no meio do **parabéns**: avisa-se que é a última festa e espera-se acabar.

```animacao
salao-de-festas-cpp
```

## Um servidor bem-educado

O programa de baixo joga partidas, uma atrás da outra. Ele mostra quatro hábitos que toda nuvem espera: receber as opções pelo **ambiente**, contar o que faz em **linhas**, obedecer ao **pedido de parar** e devolver um **código de saída**.

```cpp servidor.cpp
#include <chrono>
#include <csignal>
#include <cstdio>
#include <cstdlib>
#include <print>
#include <string>
#include <thread>

volatile std::sig_atomic_t pediramParaParar = 0;
extern "C" void aoReceberSinal(int) { pediramParaParar = 1; }      // só anota; o laço decide

int opcao(const char* nome, int padrao) {
  const char* v = std::getenv(nome);
  return v ? std::atoi(v) : padrao;
}

template <class... T>
void registrar(std::format_string<T...> f, T&&... t) {
  std::println("{}", std::format(f, std::forward<T>(t)...));
  std::fflush(stdout);                                             // a linha sai já
}

int main() {
  std::signal(SIGTERM, aoReceberSinal);
  const int ticksPorSegundo = opcao("FAISCA_TICKS", 30), jogadores = opcao("FAISCA_JOGADORES", 8);
  const auto intervalo = std::chrono::microseconds(1'000'000 / ticksPorSegundo);
  registrar("pronto ticks={} jogadores={}", ticksPorSegundo, jogadores);

  for (int partida = 1; partida <= 5 && !pediramParaParar; ++partida) {
    registrar("partida={} inicio", partida);
    auto proximo = std::chrono::steady_clock::now();
    for (int tick = 1; tick <= 30; ++tick) {                       // uma partida curtinha
      // ler a rede, avançar o mundo, enviar as fotos
      if (pediramParaParar == 1) { registrar("partida={} aviso=ultima tick={}", partida, tick); pediramParaParar = 2; }
      proximo += intervalo;
      std::this_thread::sleep_until(proximo);                      // dorme até a hora exata do próximo
    }
    registrar("partida={} fim", partida);
  }
  registrar("saindo em ordem");
  return 0;
}
```

Inicie, espere um pouco e peça para parar. No Linux, o pedido educado é o sinal `SIGTERM`, o mesmo que as nuvens usam:

```bash
g++ -std=c++23 -O2 -Wall -Wextra servidor.cpp -o servidor
FAISCA_TICKS=60 ./servidor &
sleep 0.7
kill -TERM $!
wait $!
echo "código de saída: $?"
```

```text saída
pronto ticks=60 jogadores=8
partida=1 inicio
partida=1 fim
partida=2 inicio
partida=2 aviso=ultima tick=14
partida=2 fim
saindo em ordem
código de saída: 0
```

O pedido chegou no meio da segunda partida. Ela foi **até o fim**, e a terceira não começou. Quem só mata o processo derruba oito pessoas no meio de um jogo.

## Quantas partidas por máquina?

Meça o tempo de um tick com a partida cheia. Um exemplo com números redondos: o tick leva 2 ms e acontece 30 vezes por segundo. São 60 ms de trabalho a cada 1.000, ou 6% de um núcleo.

Caberiam 16 partidas em um núcleo. Não faça isso: use umas 10. Os picos coincidem, o sistema também trabalha, e um tick atrasado é sentido por todos. Depois confira se a **memória** e a **rede** não acabam antes do processador.

| Recurso | Pergunta |
| --- | --- |
| Processador | O pior tick cabe no intervalo? |
| Memória | Cada partida carrega o mapa inteiro? Dá para dividir entre elas? |
| Rede | Quanto sai por segundo? Muitas nuvens cobram pelo tráfego de saída |

O tráfego costuma surpreender na conta. Consulte a tabela do provedor, porque os preços mudam, e multiplique pelos números do artigo [Taxa de atualização](/conceitos/taxa-de-atualizacao-e-snapshots).

## Empacotar

O jeito comum de levar o programa para a máquina é um [contêiner](/conceitos/instrucoes-do-dockerfile). Esta receita monta o programa em uma imagem e leva só o resultado para outra, vazia. Ela é para rodar na sua máquina:

```text Dockerfile
FROM gcc:15 AS montagem
COPY servidor.cpp .
RUN g++ -std=c++23 -O2 -static servidor.cpp -o /servidor

FROM scratch
COPY --from=montagem /servidor /servidor
USER 1000
EXPOSE 7777/udp
ENTRYPOINT ["/servidor"]
```

`USER 1000` faz o servidor rodar sem poderes de administrador. Se um dia ele tiver uma falha, o estrago fica contido.

## Quem cuida das máquinas

| Opção | Para quem |
| --- | --- |
| Uma máquina alugada e um serviço do [systemd](/conceitos/systemd-e-servicos) | Jogo pequeno, comunidade, testes |
| **Agones** | Quem já usa [Kubernetes](/conceitos/o-que-e-kubernetes). É de código aberto e reserva servidores para partidas |
| Serviço gerenciado, como o **Amazon GameLift Servers** | Quem prefere pagar para não cuidar |

O Kubernetes sozinho acha natural desligar um programa e ligar outro igual. Para um site, tudo bem. Para uma partida em andamento, não. O Agones acrescenta a noção de servidor **ocupado**, que não pode ser retirado.

Essas ferramentas mantêm alguns servidores **prontos**, esperando. Ligar uma máquina nova leva minutos, e ninguém espera minutos na tela de carregamento.

> [!nao] Perto dos jogadores
>
> Um servidor em São Paulo atende bem o Brasil inteiro e mal o Japão. Comece com a região onde está a maioria do seu público e abra outra quando o [ping](/conceitos/latencia-jitter-e-perda-de-pacotes) medido mostrar que vale a pena.

> [!atencao] Porta aberta é porta visitada
>
> Um servidor público recebe pacotes estranhos no primeiro dia. Abra no firewall só a porta do jogo, mantenha o sistema atualizado, limite pacotes por endereço e contrate a proteção contra inundação que o provedor oferece.

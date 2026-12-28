> [!definicao]
>
> O **Bluetooth Low Energy** (BLE) liga aparelhos próximos gastando pouca bateria. No iPhone, quem fala com ele é o **Core Bluetooth**. Um sensor de umidade no vaso é o **periférico**: ele anuncia que existe e tem dados. O iPhone é a **central**: procura, conecta e lê.

> [!analogia] O feirante que grita e o freguês que chega
>
> Na feira, o feirante **grita** de tempos em tempos: “olha o tomate!”. Ele não sabe quem está ouvindo. O freguês passa, **procura a banca de tomate**, ignora as outras e encosta. Só então a conversa começa: “quanto está?”. E, se pedir, o feirante **avisa** quando baixar o preço, sem que o freguês pergunte toda hora. Quando ele vai embora, a conversa acaba, e o grito continua.

```animacao
grito-na-feira-sw
```

## Como os dados são organizados

```ramos
Sensor do vaso
  Serviço: ambiente (181A)
    Característica: umidade (2A6F)
    Característica: temperatura (2A6E)
  Serviço: bateria (180F)
    Característica: nível (2A19)
```

- **Serviço** é um assunto.
- **Característica** é um valor dentro do assunto. Ela pode ser lida, escrita ou **assinada**, para avisar quando mudar.
- Os números são **UUIDs**. Os curtos, como `180F`, são padronizados e valem para qualquer marca. Os longos são inventados pelo fabricante.

## Os passos

**Do rádio ligado ao primeiro valor**

```fluxo
O rádio está ligado?
Procurar pelo serviço
Conectar
Descobrir serviços e características
Assinar a umidade
```

Cada passo é um pedido, e a resposta vem depois, por um [delegate](/conceitos/delegates-e-data-sources-em-swift).

## Entender os bytes

Comece pela parte que mais erra. A umidade padronizada chega em **dois bytes**, em centésimos de por cento, com o byte **menos importante primeiro**:

```swift main.swift
import Foundation

func umidade(de dados: Data) -> Double? {
    guard dados.count >= 2 else { return nil }
    let bytes = [UInt8](dados)
    let cru = UInt16(bytes[0]) | UInt16(bytes[1]) << 8
    guard cru != .max else { return nil }   // FFFF: o sensor não sabe
    return Double(cru) / 100
}

func temperatura(de dados: Data) -> Double? {
    guard dados.count >= 2 else { return nil }
    let bytes = [UInt8](dados)
    let cru = Int16(bitPattern: UInt16(bytes[0]) | UInt16(bytes[1]) << 8)
    guard cru != .min else { return nil }
    return Double(cru) / 100
}

print(umidade(de: Data([0x5E, 0x10])) ?? "sem leitura")
print(umidade(de: Data([0xFF, 0xFF])) ?? "sem leitura")
print(umidade(de: Data([0x5E])) ?? "sem leitura")
print(temperatura(de: Data([0x38, 0xFF])) ?? "sem leitura")
```

```text
41.9
sem leitura
sem leitura
-2.0
```

Na primeira linha, `5E 10` vira `0x105E`, que é 4.190 em decimal. Dividido por 100, dá 41,9%. Ler na ordem errada daria `0x5E10`, ou 240,8%, um absurdo fácil de notar. Já um erro de sinal na temperatura transforma −2 °C em mais de 650 °C, e por isso ela usa `Int16`, que aceita negativos.

## A conversa completa

```swift SensorDoVaso.swift
import CoreBluetooth
import Observation

@MainActor
@Observable
final class SensorDoVaso: NSObject {
    enum Situacao { case esperando, desligado, semPermissao, procurando, conectado }

    private(set) var situacao = Situacao.esperando
    private(set) var umidade: Double?

    private let ambiente = CBUUID(string: "181A")
    private let caracteristica = CBUUID(string: "2A6F")
    @ObservationIgnored private var central: CBCentralManager?
    @ObservationIgnored private var sensor: CBPeripheral?

    func ligar() {
        central = CBCentralManager(delegate: self, queue: .main)
    }

    func desligar() {
        central?.stopScan()
        if let sensor { central?.cancelPeripheralConnection(sensor) }
    }

    private func procurar() {
        situacao = .procurando
        central?.scanForPeripherals(withServices: [ambiente])
    }
}

extension SensorDoVaso: @MainActor CBCentralManagerDelegate {
    func centralManagerDidUpdateState(_ central: CBCentralManager) {
        switch central.state {
        case .poweredOn: procurar()
        case .poweredOff: situacao = .desligado
        case .unauthorized: situacao = .semPermissao
        default: situacao = .esperando
        }
    }

    func centralManager(_ central: CBCentralManager, didDiscover peripheral: CBPeripheral,
                        advertisementData: [String: Any], rssi RSSI: NSNumber) {
        central.stopScan()
        sensor = peripheral              // sem esta linha, ele some
        peripheral.delegate = self
        central.connect(peripheral)
    }

    func centralManager(_ central: CBCentralManager, didConnect peripheral: CBPeripheral) {
        situacao = .conectado
        peripheral.discoverServices([ambiente])
    }

    func centralManager(_ central: CBCentralManager, didDisconnectPeripheral peripheral: CBPeripheral,
                        error: (any Error)?) {
        situacao = .procurando
        if error != nil { central.connect(peripheral) }
    }
}

extension SensorDoVaso: @MainActor CBPeripheralDelegate {
    func peripheral(_ peripheral: CBPeripheral, didDiscoverServices error: (any Error)?) {
        for servico in peripheral.services ?? [] {
            peripheral.discoverCharacteristics([caracteristica], for: servico)
        }
    }

    func peripheral(_ peripheral: CBPeripheral, didDiscoverCharacteristicsFor service: CBService,
                    error: (any Error)?) {
        for item in service.characteristics ?? [] where item.uuid == caracteristica {
            peripheral.setNotifyValue(true, for: item)
        }
    }

    func peripheral(_ peripheral: CBPeripheral, didUpdateValueFor characteristic: CBCharacteristic,
                    error: (any Error)?) {
        guard let dados = characteristic.value, dados.count >= 2 else { return }
        umidade = Double(UInt16(dados[0]) | UInt16(dados[1]) << 8) / 100
    }
}
```

O código é longo, mas segue o fluxo passo a passo. Cinco pontos merecem atenção:

- **O estado vem primeiro.** Procurar antes de `.poweredOn` não funciona.
- **A busca tem filtro.** Sem ele, aparecem fones, relógios e a televisão do vizinho.
- **O periférico fica guardado.** O sistema não segura essa referência para você.
- **Assinar é melhor que perguntar.** Com `setNotifyValue`, o sensor avisa quando muda, e o rádio descansa.
- **Cair é normal.** O vaso fica na varanda, e a pessoa anda pela casa. Um `connect` não tem prazo: ele espera o aparelho voltar a ficar perto.

O `@MainActor` antes do nome do protocolo, em `extension SensorDoVaso: @MainActor CBCentralManagerDelegate`, diz que essas respostas chegam na thread principal. Isso é verdade porque passamos `queue: .main`.

## Permissão

A chave é `NSBluetoothAlwaysUsageDescription`, e a pergunta aparece quando o `CBCentralManager` é criado. Por isso o `ligar()` fica num botão “Conectar sensor”, e não na abertura.

Para um produto próprio, há um caminho mais suave desde o iOS 18, o **AccessorySetupKit**: o sistema mostra uma folha com a foto do acessório, a pessoa escolhe o dela e pronto. O aplicativo fala só com aquele aparelho.

> [!sim] Reconecte pelo identificador
>
> Guarde `peripheral.identifier` e, na próxima abertura, use `retrievePeripherals(withIdentifiers:)`. Vai direto ao sensor de ontem, sem procurar de novo.

> [!nao] Valide o que chega
>
> Outro aparelho pode anunciar o mesmo serviço. Confira o tamanho dos bytes e a faixa do valor. E nunca mande um comando importante, como abrir uma válvula, sem que o sensor exija pareamento.

> [!atencao] Teste sem o sensor
>
> O simulador não tem Bluetooth, mas um segundo iPhone pode fazer o papel do vaso, com `CBPeripheralManager`. E a leitura dos bytes, que é onde moram os erros, se testa sozinha, como fizemos acima.

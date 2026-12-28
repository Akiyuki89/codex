> [!definicao]
>
> **Bluetooth** é o rádio de curta distância que liga o celular a aparelhos próximos. O **BLE** (Bluetooth Low Energy, de baixa energia) é a versão feita para trocar **poucos dados** gastando quase nada: uma balança, um relógio, uma coleira.

> [!analogia] O farol e o porto
>
> O **farol** pisca de tempos em tempos, e diz só “estou aqui”. Isso custa pouco, e qualquer navio vê. O navio que se interessa se aproxima e **atraca**. No porto, há **armazéns** numerados, e cada um tem as suas **caixas**. Aí, sim, carrega e descarrega. Ninguém descarrega carga no meio do mar, olhando o farol.

```animacao
farol-e-porto-kt
```

## Clássico ou BLE

| | Clássico | BLE |
| --- | --- | --- |
| Para | Som e muitos dados | Leituras pequenas, de vez em quando |
| Exemplo | Fone, caixa de som | Coleira, balança, sensor |
| Bateria do acessório | Horas ou dias | Meses, com uma pilha |

Fones e caixas de som funcionam sozinhos: o Android cuida. Este artigo segue com o BLE, onde o aplicativo participa. O exemplo é a **coleira do Rex**, que mede a bateria dela e os batimentos dele.

## O mapa do que há dentro

Depois de conectado, o aparelho mostra o que tem, numa organização chamada **GATT**:

```arvore
coleira-do-rex/
├── 0x180F/  # serviço: bateria
│   └── 0x2A19  # característica: nível em %
└── 0x180D/  # serviço: batimentos
    └── 0x2A37/  # característica: medição
        └── 0x2902  # descritor: avisar quando mudar
```

- **Serviço** é um grupo de assuntos. É o armazém.
- **Característica** é um valor que se lê, escreve ou acompanha. É a caixa.
- **Descritor** é um ajuste da característica, como ligar os avisos.

Cada um tem um código, o **UUID**. Os de assuntos comuns são públicos, e por isso qualquer aplicativo entende a bateria de qualquer marca. O que é próprio da marca está no manual dela.

## Permissões

```xml AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-feature android:name="android.hardware.bluetooth_le" android:required="false" />

    <uses-permission
        android:name="android.permission.BLUETOOTH_SCAN"
        android:usesPermissionFlags="neverForLocation" />
    <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />

    <uses-permission android:name="android.permission.BLUETOOTH" android:maxSdkVersion="30" />
    <uses-permission android:name="android.permission.BLUETOOTH_ADMIN" android:maxSdkVersion="30" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" android:maxSdkVersion="30" />
</manifest>
```

`BLUETOOTH_SCAN` (procurar) e `BLUETOOTH_CONNECT` (conectar) existem do Android 12 em diante, e são pedidas na tela, como “aparelhos por perto”. Antes disso, procurar Bluetooth exigia permissão de **localização**, porque saber quais aparelhos estão em volta diz onde a pessoa está. O `neverForLocation` promete que você não faz esse uso, e dispensa a localização nas versões novas.

## Procurar

```kotlin Procurar.kt
import android.Manifest
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothManager
import android.bluetooth.le.*
import android.os.ParcelUuid
import androidx.annotation.RequiresPermission
import java.util.UUID
import kotlin.time.Duration.Companion.seconds
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.flow.firstOrNull
import kotlinx.coroutines.withTimeoutOrNull

val BATIMENTOS: UUID = UUID.fromString("0000180d-0000-1000-8000-00805f9b34fb")

@RequiresPermission(Manifest.permission.BLUETOOTH_SCAN)
suspend fun BluetoothManager.acharColeira(): BluetoothDevice? {
    val busca = adapter?.bluetoothLeScanner ?: return null
    val achados = callbackFlow {
        val ouvinte = object : ScanCallback() {
            override fun onScanResult(tipo: Int, resultado: ScanResult) {
                trySend(resultado.device)
            }
            override fun onScanFailed(codigo: Int) {
                close()
            }
        }
        val filtro = ScanFilter.Builder().setServiceUuid(ParcelUuid(BATIMENTOS)).build()
        val ajustes = ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build()
        busca.startScan(listOf(filtro), ajustes, ouvinte)
        awaitClose { busca.stopScan(ouvinte) }
    }
    return withTimeoutOrNull(10.seconds) { achados.firstOrNull() }
}
```

- O **filtro** traz só quem anuncia o serviço de batimentos. Sem ele, chega a vizinhança toda.
- **Dez segundos** e desiste. O `firstOrNull()` para a busca no primeiro achado, porque encerra o Flow e dispara o `awaitClose`. Se a busca falhar, o `close()` termina o Flow sem nenhum achado, e o resultado é `null`.
- `bluetoothLeScanner` é `null` com o Bluetooth desligado. Convide a pessoa a ligar.

## Conectar e ler

Daqui em diante, tudo é pedido e resposta, e as respostas chegam num objeto só:

```kotlin Coleira.kt
import android.Manifest
import android.bluetooth.*
import android.content.Context
import androidx.annotation.RequiresPermission
import java.util.UUID

private val BATERIA = UUID.fromString("0000180f-0000-1000-8000-00805f9b34fb")
private val NIVEL = UUID.fromString("00002a19-0000-1000-8000-00805f9b34fb")

class Coleira(private val context: Context, private val aoLer: (Int) -> Unit) : BluetoothGattCallback() {

    @RequiresPermission(Manifest.permission.BLUETOOTH_CONNECT)
    fun conectar(aparelho: BluetoothDevice): BluetoothGatt? =
        aparelho.connectGatt(context, false, this, BluetoothDevice.TRANSPORT_LE)

    @RequiresPermission(Manifest.permission.BLUETOOTH_CONNECT)
    override fun onConnectionStateChange(gatt: BluetoothGatt, status: Int, estado: Int) {
        when (estado) {
            BluetoothProfile.STATE_CONNECTED -> gatt.discoverServices()
            BluetoothProfile.STATE_DISCONNECTED -> gatt.close()
        }
    }

    @RequiresPermission(Manifest.permission.BLUETOOTH_CONNECT)
    override fun onServicesDiscovered(gatt: BluetoothGatt, status: Int) {
        gatt.getService(BATERIA)?.getCharacteristic(NIVEL)?.let(gatt::readCharacteristic)
    }

    override fun onCharacteristicRead(
        gatt: BluetoothGatt, caixa: BluetoothGattCharacteristic, bytes: ByteArray, status: Int,
    ) {
        if (status == BluetoothGatt.GATT_SUCCESS && caixa.uuid == NIVEL) aoLer(bytes[0].toInt() and 0xFF)
    }
}
```

**A ordem é sempre esta**

```fluxo
Conectar
Descobrir os serviços
Ler ou ligar os avisos
Fechar com close quando terminar
```

- **`close()`** é obrigatório. O sistema aceita poucas conexões por vez, e as esquecidas ocupam a vaga até o aplicativo morrer.
- Essas funções são chamadas numa thread que **não** é a da tela. Passe o valor por um [`StateFlow`](/conceitos/stateflow-e-sharedflow-em-kotlin).
- Mande **um pedido por vez**. Pedir a segunda leitura antes da resposta da primeira faz a segunda se perder, e o único sinal é o código que a chamada devolve.

A versão de `onCharacteristicRead` com o vetor de bytes é do Android 13. Se você atende versões anteriores, implemente **também** a antiga, sem esse parâmetro. E a partir do Android 17 há um `connectGatt` novo, que recebe os ajustes num `BluetoothGattConnectionSettings`. O usado aqui segue funcionando, marcado como obsoleto.

## Entender os bytes

A medição de batimentos vem assim, pela especificação pública: o primeiro byte traz **sinais**, um por bit. Se o último bit é 0, o batimento está no byte seguinte. Se é 1, ocupa **dois** bytes, com o menor primeiro.

```kotlin Batimentos.kt
fun batimentos(bytes: ByteArray): Int? {
    if (bytes.size < 2) return null
    fun byte(i: Int) = bytes[i].toInt() and 0xFF
    val doisBytes = byte(0) and 1 == 1
    return when {
        !doisBytes -> byte(1)
        bytes.size >= 3 -> byte(1) or (byte(2) shl 8)
        else -> null
    }
}

fun main() {
    println(batimentos(byteArrayOf(0x00, 0x5C)))
    println(batimentos(byteArrayOf(0x00, 0xB4.toByte())))
    println(batimentos(byteArrayOf(0x01, 0x04, 0x01)))
    println(batimentos(byteArrayOf(0x00)))
    println("sem o and 0xFF: ${0xB4.toByte().toInt()}")
}
```

```text
92
180
260
null
sem o and 0xFF: -76
```

O **`and 0xFF`** existe porque o `Byte` do Kotlin vai de -128 a 127. Sem ele, 180 batimentos viram um número negativo.

> [!nao] Anúncio e dados abertos
>
> O que o acessório **anuncia** é lido por qualquer celular em volta. E, depois de pareado, a documentação do Android avisa: os dados do BLE ficam ao alcance de **outros aplicativos** do mesmo aparelho. Se é algo delicado, cifre no seu protocolo, dos dois lados.

> [!atencao] Deixe o Android procurar
>
> Para parear **um** acessório, o **Companion Device Manager** (Android 8 em diante) mostra uma janela pronta com os aparelhos por perto, e o aplicativo só recebe o escolhido. Não pede localização, e você escreve bem menos. Para testar sem o acessório, separe a leitura dos bytes, como fizemos aqui: ela não precisa de rádio.

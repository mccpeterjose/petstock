<?php
$sym = 'OLAELEC.NS';
$url = 'https://query1.finance.yahoo.com/v10/finance/quoteSummary/' . $sym . '?modules=summaryDetail,defaultKeyStatistics,financialData,price';

$ch = curl_init();
curl_setopt_array($ch, [
    CURLOPT_URL => $url,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 5,
    CURLOPT_SSL_VERIFYPEER => false,
    CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/122',
    CURLOPT_HTTPHEADER => ['Accept: application/json', 'Referer: https://finance.yahoo.com/'],
]);
$raw = curl_exec($ch);
$code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

echo "HTTP Code: $code\n";
if ($code == 200) {
    echo "Length: " . strlen($raw) . "\n";
    $j = json_decode($raw, true);
    if (isset($j['quoteSummary']['error']) && $j['quoteSummary']['error']) {
         echo "Error object: " . json_encode($j['quoteSummary']['error']);
    } elseif (isset($j['quoteSummary']['result'][0])) {
         echo "Result has keys: " . implode(', ', array_keys($j['quoteSummary']['result'][0]));
         echo "\nROE: " . ($j['quoteSummary']['result'][0]['financialData']['returnOnEquity']['raw'] ?? 'null');
    } else {
         echo "No result, no error.";
    }
} else {
    echo "Raw response: " . substr($raw, 0, 200);
}
echo "\n";

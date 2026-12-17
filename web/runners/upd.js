// 26.0.0 오프라인 업데이트 알림(오너 결정 A): 앱이 꺼져 있어도 안드로이드가 주기적으로(15분~수 시간) 이 파일을 돌려요.
// version.json을 보고 새 판이거나 minNative가 오르면 폰 알림을 한 번 띄워요. 웹뷰 밖에서 돌아서 게임 코드·저장은 못 봐요.
const PATCH = 'https://raw.githubusercontent.com/huntinghawk9999-blip/dongne-dental-patch/main/version.json';
const kv = k => { const r = CapacitorKV.get(k); return r && typeof r === 'object' ? r.value : r };
const vcmp = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d } return 0 };
// 게임이 켜질 때 지금 판·앱 버전을 알려 줘요(이미 받은 판은 알리지 않게)
addEventListener('seen', (resolve, reject, a) => {
  try { if (a && a.ver) { CapacitorKV.set('ver', String(a.ver)); if (a.nat) CapacitorKV.set('nat', String(a.nat)) } resolve() } catch (e) { reject(e) }
});
addEventListener('check', async (resolve, reject) => {
  try {
    const ver = kv('ver'), nat = kv('nat') || '0.0.0', told = kv('told') || '';
    if (!ver) return resolve();// 한 번도 켜지 않았으면 기다려요
    const m = await (await fetch(PATCH + '?t=' + Date.now())).json();
    if (!m || !m.version || vcmp(m.version, ver) <= 0 || m.version === told) return resolve();
    const app = m.minNative && vcmp(nat, m.minNative) < 0;
    CapacitorNotifications.schedule([{ id: 2601, title: '동네치과 원장님', body: app ? '새 앱이 나왔어요! 눌러서 받아 주세요' : '새 업데이트가 나왔어요! 눌러서 받아 주세요',
      scheduleAt: new Date(Date.now() + 1000), smallIcon: 'ic_stat_notify', channelId: 'update', autoCancel: true }]);
    CapacitorKV.set('told', m.version); resolve();
  } catch (e) { resolve() }// 인터넷이 없으면 다음 차례에
});

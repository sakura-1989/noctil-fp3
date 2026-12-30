/* Original parameterized FP3 practice questions, based on the user's study topics. */
const GROUPS=['ライフプラン','リスク管理','金融資産運用','タックス','不動産','相続・贈与'];
const QUOTA=[3,2,4,5,3,3];
const R=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const P=a=>a[R(0,a.length-1)];
const round=(n,d=0)=>Math.round((n+Number.EPSILON)*10**d)/10**d;
const fmt=n=>Number(n).toLocaleString('ja-JP',{maximumFractionDigits:4});
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=R(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const table=(rows,head=['項目','金額・条件'])=>'<table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
const T=[];
const add=(id,group,name,make)=>T.push({id,group,name,make});
function q(stem,ans,unit,why,wrong=[],data='',dp=0){
 ans=round(ans,dp); let values=[ans];for(let v of wrong){v=round(v,dp);if(Number.isFinite(v)&&v>=0&&!values.includes(v))values.push(v);if(values.length===3)break;}
 let step=Math.max(10**-dp,round(Math.abs(ans)*.12,dp));while(values.length<3){let v=round(ans+step*values.length,dp);if(!values.includes(v))values.push(v);else step+=10**-dp;}
 const steps=Array.isArray(why)?why:[why];return {stem,ans,unit,why:steps.join("\n"),steps,data,options:shuffle(values),dp};
}
add('growth',0,'キャッシュフロー：変動率',()=>{
 let x=R(160,350),p=R(1,4),y=R(2,5),a=x*(1+p/100)**y;
 return q('基準年から'+y+'年後の基本生活費はいくらか。万円未満を最後に四捨五入。',a,'万円',['変動率を小数にする：'+p+'÷100＝'+fmt(p/100),'増加後の倍率：1＋'+fmt(p/100)+'＝'+fmt(1+p/100),'基準年の金額に、年数分の倍率を掛ける：'+fmt(x)+'×'+Array(y).fill(fmt(1+p/100)).join('×')+'＝約'+fmt(a)+'万円','途中計算では丸めず、最後に万円未満を四捨五入：'+fmt(round(a))+'万円'],[x*(1+p/100),x*p/100*y,x*(1+p*y/100)],table([['基準年の基本生活費',x+'万円'],['毎年の変動率',p+'％']]));
});
add('balance',0,'キャッシュフロー：残高',()=>{
 let x=R(700,1500),p=R(1,4),s=P([-1,1])*R(80,450);
 return q('翌年末の金融資産残高を求めよ。万円未満は四捨五入する。',x*(1+p/100)+s,'万円',['運用率を小数にする：'+p+'÷100＝'+fmt(p/100),'運用益：'+fmt(x)+'×'+fmt(p/100)+'＝'+fmt(x*p/100)+'万円','運用後の残高：'+fmt(x)+'＋'+fmt(x*p/100)+'＝'+fmt(x*(1+p/100))+'万円','年間収支を加える：'+fmt(x*(1+p/100))+'＋（'+fmt(s)+'）＝'+fmt(x*(1+p/100)+s)+'万円','万円未満を最後に四捨五入します。'],[x+s,x*(1+p/100)-s,x*p/100+s],table([['前年末の金融資産残高',x+'万円'],['運用率',p+'％'],['当年の年間収支',s+'万円']]));
});
add('increase',0,'割合：増加額と増加後',()=>{
 let x=R(50,300)*10,p=P([0.5,1,1.5,2,2.5,3,4,5]),after=!!R(0,1);
 return q('年間支出'+fmt(x)+'万円が'+p+'％増加した。'+(after?'増加後の支出総額':'増加額のみ')+'はいくらか。',after?x*(1+p/100):x*p/100,'万円',['割合を小数にする：'+p+'÷100＝'+fmt(p/100),'増加額：'+fmt(x)+'×'+fmt(p/100)+'＝'+fmt(x*p/100)+'万円',after?'増加後の総額：'+fmt(x)+'＋'+fmt(x*p/100)+'＝'+fmt(x*(1+p/100))+'万円':'今回は増えた額だけが問われているため、元の金額は足しません。'],[after?x*p/100:x*(1+p/100),x*p/10,x+p], '',2);
});
add('medicalcap',0,'高額療養費：払い戻し',()=>{
 let x=R(50,180)*10000,cap=80100+(x-267000)*.01,refund=x*.3-cap;
 return q('70歳未満、3割負担で下記の限度額の式が適用される。多数回該当・他の医療費等はない。払い戻し額を求めよ。',refund,'円',['窓口の負担は総医療費の3割：'+fmt(x)+'×0.3＝'+fmt(x*.3)+'円','限度額の計算式の括弧内：'+fmt(x)+'－267,000＝'+fmt(x-267000)+'円','1％を掛ける：'+fmt(x-267000)+'×0.01＝'+fmt((x-267000)*.01)+'円','自己負担限度額：80,100＋'+fmt((x-267000)*.01)+'＝'+fmt(cap)+'円','払い戻し額：'+fmt(x*.3)+'－'+fmt(cap)+'＝'+fmt(refund)+'円'],[cap,x*.3,refund+2670],table([['総医療費（10割）',fmt(x)+'円'],['限度額の式','80,100＋(総医療費－267,000)×1％']]));
});
add('coverage',1,'死亡保障：必要保障額',()=>{
 let expense=[R(2,5)*100,R(65,90)*100,R(25,40)*100],income=[R(10,20)*100,R(12,30)*100],asset=R(4,10)*100;
 let e=expense.reduce((a,b)=>a+b),i=income.reduce((a,b)=>a+b);
 return q('家計の必要保障額を求めよ。金融資産は全額利用できるものとする。',e-i-asset,'万円',['支出を合計：'+expense.map(fmt).join('＋')+'＝'+fmt(e)+'万円','収入を合計：'+income.map(fmt).join('＋')+'＝'+fmt(i)+'万円','支出から収入を引く：'+fmt(e)+'－'+fmt(i)+'＝'+fmt(e-i)+'万円','利用できる金融資産も引く：'+fmt(e-i)+'－'+fmt(asset)+'＝'+fmt(e-i-asset)+'万円'],[e-i,e-asset,e+i],table([['葬儀等',expense[0]+'万円'],['遺族生活費',expense[1]+'万円'],['教育・住居費',expense[2]+'万円'],['遺族年金',income[0]+'万円'],['遺族の収入',income[1]+'万円']])+'<p>別途、金融資産 '+asset+'万円を保有。</p>');
});
add('car',1,'自動車保険：補償対象',()=>{
 let cases=[['運転者の友人のケガ（運転者に賠償責任あり）','対人賠償'],['運転者が他人の車を壊した','対物賠償'],['単独事故で契約車自体が損傷した（一般型車両保険）','車両保険'],['契約車に同乗していた運転者の配偶者のケガ','人身傷害']];
 let [s,a]=P(cases),opts=shuffle([a,...shuffle(cases.map(c=>c[1]).filter(x=>x!==a)).slice(0,2)]);
 // Numeric fields are not used for text alternatives.
 return {stem:'一般的な契約条件で、次の事故について主に対象となる補償を選べ。'+s,ans:a,unit:'',why:'事故の対象を分類して、補償の対象を確認します。',steps:['今回の状況：'+s,'対人賠償は他人の死傷、対物賠償は他人の物に対する賠償。人身傷害は契約車の乗員等のケガ、車両保険は契約車そのものの損害です。','この条件で主に対象となるのは'+a+'です。契約の補償範囲・親族等の除外条件にも注意します。'],data:'',options:opts};
});
add('lifeDed',1,'生命保険料控除：別区分',()=>{
 let x=R(11,19)*4000,y=R(6,9)*4000;
 const d=z=>z<=20000?z:z<=40000?z/2+10000:z<=80000?z/4+20000:40000;
 return q('所得税の生命保険料控除額を求めよ。いずれも新契約で、通常の控除額計算を適用（23歳未満の扶養親族なし）。',d(x)+d(y),'円',['一般生命保険料は'+fmt(x)+'円。4万円超～8万円以下の式を使う。','一般の控除額：'+fmt(x)+'÷4＋20,000＝'+fmt(x/4)+'＋20,000＝'+fmt(d(x))+'円','介護医療保険料は'+fmt(y)+'円。2万円超～4万円以下の式を使う。','介護医療の控除額：'+fmt(y)+'÷2＋10,000＝'+fmt(y/2)+'＋10,000＝'+fmt(d(y))+'円','各区分の控除額を合計：'+fmt(d(x))+'＋'+fmt(d(y))+'＝'+fmt(d(x)+d(y))+'円。保険料そのものを先に合算しません。'],[d(x+y),x+y,d(x)],table([['一般生命保険料',fmt(x)+'円'],['介護医療保険料',fmt(y)+'円']])+table([['2万円以下','全額'],['2万円超～4万円以下','1/2＋1万円'],['4万円超～8万円以下','1/4＋2万円'],['8万円超','4万円']],['年間保険料','各区分の控除額']));
});
// Stock valuation: all four indicators, displayed with full Japanese terms.
const STOCK_IDS=['per','pbr','yield','payout'];
const STOCK_NAMES=['株価収益率（PER）','株価純資産倍率（PBR）','配当利回り','配当性向'];
const STOCK_UNITS=['倍','倍','％','％'];
const stockValues=(p,e,b,d)=>[p/e,p/b,d/p*100,d/e*100];
function stockFormula(i,p,e,b,d){
 return [fmt(p)+'÷'+fmt(e),fmt(p)+'÷'+fmt(b),fmt(d)+'÷'+fmt(p)+'×100',fmt(d)+'÷'+fmt(e)+'×100'][i];
}
function stockSteps(i,p,e,b,d,dp){
 const value=stockValues(p,e,b,d)[i],n=[p,p,d,d][i],den=[e,b,p,e][i],numName=['株価','株価','1株当たり年間配当金','1株当たり年間配当金'][i],denName=['1株当たり利益（EPS）','1株当たり純資産（BPS）','株価','1株当たり利益（EPS）'][i];
 return ['資料から'+numName+' '+fmt(n)+'円、'+denName+' '+fmt(den)+'円を読み取ります。',STOCK_NAMES[i]+'＝'+numName+'÷'+denName+(i>=2?'×100':''),'まず割り算：'+fmt(n)+'÷'+fmt(den)+'＝'+(Number.isInteger(n/den)?fmt(n/den):'約'+fmt(n/den)),...(i>=2?['割合を％にする：割り算の結果×100＝約'+fmt(value)+'％']:[]),'途中は丸めず、小数第'+(dp+1)+'位を四捨五入：'+fmt(round(value,dp))+STOCK_UNITS[i]];
}
function stockData(p,e,b,d){return '<p>【A社の株式データ】</p>'+table([['株価',fmt(p)+'円'],['1株当たり年間配当金',fmt(d)+'円'],['1株当たり利益（EPS）',fmt(e)+'円'],['1株当たり純資産（BPS）',fmt(b)+'円']])}
for(const [i,id] of STOCK_IDS.entries()){
 add(id,2,STOCK_NAMES[i]+'：計算',()=>{
 let price=R(10,40)*100,eps=R(8,25)*10,bps=R(12,36)*100,div=R(2,12)*10,vals=stockValues(price,eps,bps,div);
 return q('次の資料を読んで、A社の'+STOCK_NAMES[i]+'を求めてみましょう。小数第2位を四捨五入してください。',vals[i],STOCK_UNITS[i],stockSteps(i,price,eps,bps,div,1),vals.filter((_,j)=>j!==i),stockData(price,eps,bps,div),1);
 });
}
// Three statements, one wrong or one correct. Each round uses fresh source values.
add('docStockStatements',2,'資料：株価指標の式・正誤判定',()=>{
 let p=R(10,40)*100,e=R(8,25)*10,b=R(12,36)*100,d=R(2,12)*10,vals=stockValues(p,e,b,d),indices=shuffle([0,1,2,3]).slice(0,3),target=P(indices),askWrong=!!R(0,1),mapWrong=[1,0,3,2];
 let statements=indices.map(i=>{
  const correct=askWrong?i!==target:i===target;
  // Use another ratio's expression to model typical numerator / denominator confusion.
  let fi=correct?i:mapWrong[i],expr=stockFormula(fi,p,e,b,d),v=round(vals[fi],1);
  if(!correct&&v===round(vals[i],1)){v=round(round(vals[i],1)+1,1);expr=stockFormula(i,p,e,b,d)}
  return {i,correct,text:STOCK_NAMES[i]+'：'+expr+' ≒ '+fmt(v)+STOCK_UNITS[i]};
 });
 let steps=['資料から株価・年間配当金・1株当たり利益・1株当たり純資産を読み取り、各指標の式を確認します。'];
 for(let item of statements){let i=item.i;steps.push(STOCK_NAMES[i]+' の正しい式：'+['株価÷1株当たり利益','株価÷1株当たり純資産','1株当たり年間配当金÷株価×100','1株当たり年間配当金÷1株当たり利益×100'][i]+'。'+stockFormula(i,p,e,b,d)+' ≒ '+fmt(round(vals[i],1))+STOCK_UNITS[i]+'。提示の記述は'+(item.correct?'正しい':'誤り')+'です。')}
 steps.push('今回は「'+(askWrong?'誤っている':'正しい')+'」記述を選ぶ問題なので、'+STOCK_NAMES[target]+'の記述が答えです。');
 return {stem:'下の資料に基づく株式の評価指標に関する記述のうち、'+(askWrong?'誤っている':'正しい')+'ものを1つ選んでみましょう。小数第2位を四捨五入しています。',ans:statements.find(x=>x.i===target).text,unit:'',options:shuffle(statements.map(x=>x.text)),data:stockData(p,e,b,d),steps,why:steps.join('\n'),concepts:indices.map(i=>STOCK_IDS[i])};
});
add('forex',2,'外貨預金：円転',()=>{
 let usd=R(5,20)*1000,p=P([1,1.5,2,2.5,3]),ttb=R(115,157),tts=ttb+2,a=usd*(1+p/100);
 return q('米ドル定期預金を1年間預け、満期に元利合計を円に交換する。税金・手数料（提示レート以外）は考慮しない。受取円貨を求めよ。',a*ttb,'円',['年利を小数にする：'+p+'÷100＝'+fmt(p/100),'利息：'+fmt(usd)+'×'+fmt(p/100)+'＝'+fmt(usd*p/100)+'ドル','元利合計：'+fmt(usd)+'＋'+fmt(usd*p/100)+'＝'+fmt(a)+'ドル','ドルを円に換えるときは銀行が外貨を買うため、TTB（'+ttb+'円／ドル）を使用します。','円貨：'+fmt(a)+'×'+ttb+'＝'+fmt(a*ttb)+'円'],[a*tts,usd*ttb,a*(ttb+1)],table([['預入額',fmt(usd)+'ドル'],['年利（単利）',p+'％'],['TTS',tts+'円'],['TTM',ttb+1+'円'],['TTB',ttb+'円']]));
});
add('stocks',2,'株式：売買単位',()=>{
 let p=R(8,50)*100,n=100,d=R(10,60);
 return q('A社株式を1単元購入する場合の購入代金を求めよ。手数料等は考慮しない。',p*n,'円',['1単元は100株です。1株当たりの株価は'+fmt(p)+'円。','購入代金＝株価×株数：'+fmt(p)+'×'+n+'＝'+fmt(p*n)+'円','年間配当金は購入代金の計算には不要です。'],[p,p*1000,d*n],table([['株価',fmt(p)+'円'],['単元株数','100株'],['1株当たり年間配当',d+'円']]));
});
add('pp',2,'割合：ポイント差',()=>{
 let a=R(15,70),b=a+R(1,10);
 return q('配当性向が'+a+'％から'+b+'％へ変化した。何パーセントポイント上昇したか。',b-a,'ポイント',['初めの比率は'+a+'％、変化後は'+b+'％。','パーセントポイントの差＝変化後－変化前：'+b+'－'+a+'＝'+(b-a)+'ポイント','増加率（差÷元の比率×100）とは異なります。'],[b,a,(b-a)/a*100],'',2);
});
add('retire',3,'退職所得：引いて半分',()=>{
 let y=R(12,37),m=R(0,11),n=y+(m>0?1:0),ded=n<=20?40*n:800+70*(n-20),pay=ded+R(5,25)*40,a=(pay-ded)/2;
 return q('一般の従業員が退職した。退職所得の金額を求めよ。障害退職・役員・短期勤続等の例外や他の退職金はない。',a,'万円',['勤続期間'+y+'年'+m+'か月：1年未満の端数を切り上げて'+n+'年。',n<=20?'20年以下なので退職所得控除＝40×'+n+'＝'+fmt(ded)+'万円':'20年超なので退職所得控除＝800＋70×（'+n+'－20）＝800＋'+fmt(70*(n-20))+'＝'+fmt(ded)+'万円','退職金から控除を引く：'+fmt(pay)+'－'+fmt(ded)+'＝'+fmt(pay-ded)+'万円','一般の退職所得は残額の1/2：'+fmt(pay-ded)+'÷2＝'+fmt(a)+'万円'],[pay-ded,ded,pay/2],table([['勤続期間',y+'年'+m+'か月'],['退職一時金',fmt(pay)+'万円']]));
});
add('incomeTax',3,'所得税：速算表',()=>{
 let taxable=P([R(34,65)*10,R(70,88)*10,R(92,170)*10]),ded=R(10,25)*10,income=taxable+ded;
 let rate=taxable<695?.2:taxable<900?.23:.33,sub=taxable<695?42.75:taxable<900?63.6:153.6,a=(taxable*rate-sub)*10000;
 return q('総合課税の所得税額（復興特別所得税・税額控除なし）を求めよ。提示以外の所得・控除はない。',a,'円',['課税所得＝所得金額－所得控除：'+fmt(income)+'－'+fmt(ded)+'＝'+fmt(taxable)+'万円','円に換算：'+fmt(taxable)+'×10,000＝'+fmt(taxable*10000)+'円','速算表から税率'+fmt(rate*100)+'％、速算控除額'+fmt(sub*10000)+'円を選ぶ。','税率を掛ける：'+fmt(taxable*10000)+'×'+fmt(rate)+'＝'+fmt(taxable*rate*10000)+'円','速算控除を引く：'+fmt(taxable*rate*10000)+'－'+fmt(sub*10000)+'＝'+fmt(a)+'円'],[taxable*rate*10000,(income*rate-sub)*10000,a+ded*10000],table([['所得金額',income+'万円'],['所得控除合計',ded+'万円']])+table([['330万円～694万9,000円','20％','427,500円'],['695万円～899万9,000円','23％','636,000円'],['900万円～1,799万9,000円','33％','1,536,000円']],['課税所得（抜粋）','税率','速算控除']));
});
add('temporary',3,'一時所得：算入額',()=>{
 let pay=R(40,90)*10,gain=R(1,34)*10,receive=pay+gain;
 return q('満期保険金について、総所得金額への算入額はいくらか。保険料負担者と受取人は同一。他の一時所得はない。',Math.max(0,gain-50)/2,'万円',['利益：'+fmt(receive)+'－'+fmt(pay)+'＝'+fmt(gain)+'万円','特別控除は利益を限度に最高50万円：'+fmt(Math.min(gain,50))+'万円。','一時所得＝'+fmt(gain)+'－'+fmt(Math.min(gain,50))+'＝'+fmt(Math.max(0,gain-50))+'万円','総所得金額への算入額は1/2：'+fmt(Math.max(0,gain-50))+'÷2＝'+fmt(Math.max(0,gain-50)/2)+'万円'],[Math.max(0,gain-50),gain/2,gain],table([['満期保険金',receive+'万円'],['払込保険料総額',pay+'万円']]));
});
add('offset',3,'損益通算：土地利子',()=>{
 let income=R(40,90)*10,loss=R(8,20)*10,interest=R(2,6)*10,misc=R(1,5)*10;
 return q('損益通算後の総所得金額を求めよ。所得控除前で、以下以外の所得はない。',income-loss+interest,'万円',['不動産所得の赤字は'+fmt(loss)+'万円。そのうち土地取得借入金利子'+fmt(interest)+'万円は損益通算できません。','通算できる赤字：'+fmt(loss)+'－'+fmt(interest)+'＝'+fmt(loss-interest)+'万円','雑所得の赤字'+fmt(misc)+'万円は他の所得と通算できません。','給与所得から通算可能な赤字だけ引く：'+fmt(income)+'－'+fmt(loss-interest)+'＝'+fmt(income-loss+interest)+'万円'],[income-loss,income-loss+interest-misc,income-loss-misc],table([['給与所得（所得金額）',income+'万円'],['不動産所得の赤字',loss+'万円'],['上記赤字に対応する土地取得借入金利子',interest+'万円'],['雑所得の赤字',misc+'万円']]));
});
add('medDed',3,'医療費控除',()=>{
 let treatment=R(18,50),insurance=R(1,7),beauty=R(7,15);
 return q('総所得金額等が200万円以上である。医療費控除額を求めよ。美容目的の支出は対象外。',treatment-insurance-10,'万円',['対象になる治療費は'+fmt(treatment)+'万円。美容目的の'+fmt(beauty)+'万円は除外します。','補填金を差し引く：'+fmt(treatment)+'－'+fmt(insurance)+'＝'+fmt(treatment-insurance)+'万円','総所得金額等200万円以上なので基準額は10万円。','控除額：'+fmt(treatment-insurance)+'－10＝'+fmt(treatment-insurance-10)+'万円'],[treatment+beauty-insurance-10,treatment-10,treatment-insurance],table([['治療費',treatment+'万円'],['治療費に対する補填金',insurance+'万円'],['美容目的の支出',beauty+'万円']]));
});
add('pension',3,'公的年金等：雑所得',()=>{
 let age=P([62,64,65,67,71]),rev=P([R(80,125),130,R(150,320),330,R(340,410),R(420,770),R(780,1000),R(1010,1150)]);
 let low=age<65?130:330,base=age<65?60:110,dc=rev<=low?base:rev<=410?rev*.25+27.5:rev<=770?rev*.15+68.5:rev<=1000?rev*.05+145.5:195.5,a=Math.max(0,rev-dc);
 return q('公的年金等に係る雑所得の金額を求めよ。他の所得はなく、下記の控除式を用いる。',a,'万円',['年齢'+age+'歳なので'+(age<65?'65歳未満':'65歳以上')+'の欄を選び、年金収入'+fmt(rev)+'万円が該当する行を読む。','控除額：'+(rev<=low?fmt(base)+'万円':rev<=410?fmt(rev)+'×0.25＋27.5＝'+fmt(dc)+'万円':rev<=770?fmt(rev)+'×0.15＋68.5＝'+fmt(dc)+'万円':rev<=1000?fmt(rev)+'×0.05＋145.5＝'+fmt(dc)+'万円':'195.5万円'),'年金収入－控除額：'+fmt(rev)+'－'+fmt(dc)+'＝'+fmt(rev-dc)+'万円','マイナスなら0円。公的年金等の雑所得は退職所得のように半分にしません。'],[dc,a/2,rev],table([['年齢',age+'歳'],['年金収入',rev+'万円']])+table([['130万円以下','60万円','110万円'],['130万円超～330万円以下','収入×25％＋27.5万円','110万円'],['330万円超～410万円以下','収入×25％＋27.5万円','収入×25％＋27.5万円'],['410万円超～770万円以下','収入×15％＋68.5万円','同左'],['770万円超～1,000万円以下','収入×5％＋145.5万円','同左'],['1,000万円超','195.5万円','同左']],['年金収入','65歳未満','65歳以上']),2);
});
// Original site-plan drawings (schematic, not a copy of a past exam).
const lot=(question,config)=>({...question,visual:{kind:'lot',...config}});
function lotSteps(front,depth,w,b,f,k,askBuilding){
 let area=front*depth,limit=w*k*100,allowed=Math.min(f,limit);
 let steps=['建築面積は建物を真上から見た面積、延べ面積は全階の床面積の合計です。今回は'+(askBuilding?'建築面積':'延べ面積')+'を求めます。','敷地面積：'+front+'m×'+depth+'m＝'+fmt(area)+'㎡'];
 if(askBuilding){steps.push('建ぺい率を小数にする：'+b+'÷100＝'+fmt(b/100),'建築面積の最高限度：'+fmt(area)+'×'+fmt(b/100)+'＝'+fmt(area*b/100)+'㎡');}
 else{steps.push('道路幅員による容積率：'+w+'×'+k+'＝'+fmt(w*k)+'（倍率）＝'+fmt(limit)+'％','指定容積率'+f+'％と道路による'+fmt(limit)+'％を比較し、小さい'+fmt(allowed)+'％を採用。','容積率を小数にする：'+fmt(allowed)+'÷100＝'+fmt(allowed/100),'延べ面積の最高限度：'+fmt(area)+'×'+fmt(allowed/100)+'＝'+fmt(area*allowed/100)+'㎡');}
 return steps;
}
function normalLotQuestion(askBuilding,docMode=false){
 let front=R(10,30),depth=R(10,30),w=R(4,11),b=P([40,50,60,80]),f=P([100,150,200,300,400]),k=P([.4,.6]),area=front*depth,allowed=Math.min(f,w*k*100),answer=area*(askBuilding?b:allowed)/100;
 let data='';
 return lot(q('図の土地に建物を建築する場合、'+(askBuilding?'建築面積':'延べ面積')+'の最高限度を求めてみましょう。記載のない緩和・特例は考えません。',answer,'㎡',lotSteps(front,depth,w,b,f,k,askBuilding),[area*f/100,area*b/100,area*w*k,area],data,2),{front,depth,w,b,f,k});
}
add('building',4,'建ぺい率：建築面積',()=>normalLotQuestion(true));
add('floor',4,'容積率：前面道路',()=>normalLotQuestion(false));
add('setback',4,'セットバック：有効敷地',()=>{
 let front=R(10,24),depth=R(10,20),w=P([2,2.5,3,3.5]),river=!!R(0,1),back=(4-w)/(river?1:2),a=front*depth,area=a-front*back;
 let steps=['必要な道路幅員は4m、現況は'+w+'m。足りない幅：4－'+w+'＝'+fmt(4-w)+'m',river?'対岸が川のため、こちらの敷地だけで不足幅を負担します。後退距離：'+fmt(back)+'m':'両側で均等に後退する：'+fmt(4-w)+'÷2＝'+fmt(back)+'m','元の敷地面積：'+front+'×'+depth+'＝'+fmt(a)+'㎡','道路として後退する部分：'+front+'×'+fmt(back)+'＝'+fmt(front*back)+'㎡','有効敷地面積：'+fmt(a)+'－'+fmt(front*back)+'＝'+fmt(area)+'㎡'];
 return lot(q('図の長方形の土地について、セットバック後の有効敷地面積を求めてみましょう。42条2項道路で原則4m確保が必要です。'+(river?'向かい側は川で後退できません。':'道路中心線の両側で均等に後退します。'),area,'㎡',steps,[a-front*(4-w)/(river?2:1),front*back,a],'',2),{front,depth,w,setback:true,river});
});
add('combined',4,'セットバック後の建ぺい率',()=>{
 let front=R(10,20),depth=R(10,20),w=P([2,3]),b=P([50,60,80]),back=(4-w)/2,orig=front*depth,a=orig-front*back;
 return lot(q('図の42条2項道路の両側で均等に後退します。道路は4mを確保し、建ぺい率の緩和はありません。建築面積の最高限度を求めてみましょう。',a*b/100,'㎡',['不足幅：4－'+w+'＝'+(4-w)+'m。両側で均等に後退するので、'+(4-w)+'÷2＝'+fmt(back)+'m','元の敷地：'+front+'×'+depth+'＝'+fmt(orig)+'㎡','道路に提供する部分：'+front+'×'+fmt(back)+'＝'+fmt(front*back)+'㎡','有効敷地：'+fmt(orig)+'－'+fmt(front*back)+'＝'+fmt(a)+'㎡','建ぺい率を小数化：'+b+'÷100＝'+fmt(b/100),'建築面積の限度：'+fmt(a)+'×'+fmt(b/100)+'＝'+fmt(a*b/100)+'㎡'],[orig*b/100,a,a*(1-b/100)],'',2),{front,depth,w,b,setback:true,river:false});
});
add('heirs',5,'法定相続分：配偶者と順位',()=>{
 let kind=R(0,2),n=R(1,kind===1?2:4),d=kind+2,total=d*n*R(10,35)*10,people=['子','父母のうち存命の者','全血兄弟姉妹'][kind],cond=['父母も存命','子・孫なし、祖父母も存命','子・孫・直系尊属なし'][kind],target=!!R(0,1);
 return q('被相続人の配偶者と'+people+n+'人がいる。'+cond+'。放棄・代襲なし。法定相続分で分けた場合、'+(target?'配偶者':'該当する'+people+'1人')+'の取得額を求めよ。',target?total*(d-1)/d:total/d/n,'万円',['相続順位は子→直系尊属→兄弟姉妹。今回は'+people+'が該当し、配偶者も常に相続人です。','配偶者の取り分は'+(d-1)+'/'+d+'、'+people+'全体では1/'+d+'。','配偶者：'+fmt(total)+'×'+(d-1)+'÷'+d+'＝'+fmt(total*(d-1)/d)+'万円','該当する'+people+'全体：'+fmt(total)+'÷'+d+'＝'+fmt(total/d)+'万円。1人当たり：'+fmt(total/d)+'÷'+n+'＝'+fmt(total/d/n)+'万円'],[total/2,total/d,total/n],table([['遺産総額',fmt(total)+'万円']]));
});
add('substitute',5,'代襲相続・放棄',()=>{
 let n=R(2,3),total=4*n*R(10,25)*10,refuse=!!R(0,1),a=refuse?0:total/4/n;
 return q('被相続人には配偶者、長男（存命）、次男（'+(refuse?'相続放棄':'相続開始前に死亡')+'）がいる。次男には子が'+n+'人いる。次男の子1人の法定相続分に応じた取得額は？ 他の相続人はいない。',a,'万円',refuse?['相続放棄は代襲相続の原因になりません。','次男の子には法定相続分がなく、取得額は0万円。']:['配偶者が1/2、子のグループが1/2を相続。子の合計は'+fmt(total)+'÷2＝'+fmt(total/2)+'万円','次男が生きていたと考えて、子のグループを2系統で分ける：'+fmt(total/2)+'÷2＝'+fmt(total/4)+'万円','次男の分を孫'+n+'人で均等に分ける：'+fmt(total/4)+'÷'+n+'＝'+fmt(a)+'万円'],[total/4,total/2/(n+1),total/2/n],table([['遺産総額',fmt(total)+'万円']]));
});
add('inheritDed',5,'基礎控除／非課税限度',()=>{
 let n=R(2,5),type=R(0,2),names=['遺産に係る基礎控除額','相続人が受け取る死亡保険金の非課税限度額','相続人が受け取る死亡退職金の非課税限度額'];
 return q('法定相続人は'+n+'人であり、全員相続人として受け取る。'+names[type]+'を求めよ。',type===0?3000+600*n:500*n,'万円',['何の金額を求めるか確認：'+names[type],type===0?'基礎控除＝3,000万円＋600万円×法定相続人の数。':'死亡保険金・死亡退職金の非課税限度＝500万円×法定相続人の数。',type===0?'600×'+n+'＝'+fmt(600*n)+'万円。3,000＋'+fmt(600*n)+'＝'+fmt(3000+600*n)+'万円':'500×'+n+'＝'+fmt(500*n)+'万円'],[3000+600*n,500*n,600*n,3000+500*n]);
});
add('land',5,'借地権／貸宅地',()=>{
 let road=R(8,25)*10,area=R(10,30)*20,c=R(0,6),ratio=(90-c*10)/100,borrow=!!R(0,1),self=road*area,letter='ABCDEFG'[c];
 return q('普通借地権が設定された宅地の'+(borrow?'借地権':'貸宅地')+'の相続税評価額を求めよ。奥行価格補正率は1.0、他の補正なし。単位は千円。',self*(borrow?ratio:1-ratio),'千円',['路線価'+road+letter+'は'+road+'千円／㎡、'+letter+'は借地権割合'+fmt(ratio*100)+'％。','自用地評価額：'+fmt(road)+'×'+fmt(area)+'×1.0＝'+fmt(self)+'千円',borrow?'借地権は借りる側。割合をそのまま使う：'+fmt(ratio*100)+'÷100＝'+fmt(ratio):'貸宅地は貸す側。残りの割合：1－'+fmt(ratio)+'＝'+fmt(1-ratio),'評価額：'+fmt(self)+'×'+fmt(borrow?ratio:1-ratio)+'＝'+fmt(self*(borrow?ratio:1-ratio))+'千円'],[self*(borrow?1-ratio:ratio),self,self/10],table([['路線価の表示',road+letter],['面積',area+'㎡'],['借地権割合','A90％・B80％・C70％・D60％・E50％・F40％・G30％']]));
});
add('rental',5,'貸家建付地',()=>{
 let self=R(30,100)*100,ratio=P([.5,.6,.7,.8]),leased=P([.5,.8,1]),a=self*(1-ratio*.3*leased);
 return q('所有者が土地に建てた貸家の敷地（貸家建付地）の相続税評価額を求めよ。',a,'万円',['貸家建付地＝自用地評価額×（1－借地権割合×借家権割合×賃貸割合）。','各割合を小数にして掛ける：'+fmt(ratio)+'×0.3×'+fmt(leased)+'＝'+fmt(ratio*.3*leased),'残りの割合：1－'+fmt(ratio*.3*leased)+'＝'+fmt(1-ratio*.3*leased),'評価額：'+fmt(self)+'×'+fmt(1-ratio*.3*leased)+'＝'+fmt(a)+'万円。土地だけを貸す貸宅地とは別の式です。'],[self*(1-ratio),self*ratio*.3*leased,self*(1-ratio*.3)],table([['自用地評価額',self+'万円'],['借地権割合',fmt(ratio*100)+'％'],['借家権割合','30％'],['賃貸割合',fmt(leased*100)+'％']]),2);
});
add('smallLand',5,'小規模宅地等の特例',()=>{
 let type=R(0,2),k=['特定居住用宅地等','特定事業用宅地等','貸付事業用宅地等'][type],cap=[330,400,200][type],r=type===2?.5:.8,x=R(20,90)*100,area=R(5,Math.floor(cap/10))*10;
 return q('次の宅地全体が小規模宅地等の特例の対象となり、適用要件を満たす。減額後の相続税評価額はいくらか。',x*(1-r),'万円',[''+k+'の限度面積は'+cap+'㎡、減額割合は'+fmt(r*100)+'％。今回は全体が対象です。','減額する金額：'+fmt(x)+'×'+fmt(r)+'＝'+fmt(x*r)+'万円','減額後の評価額：'+fmt(x)+'－'+fmt(x*r)+'＝'+fmt(x*(1-r))+'万円'],[x*r,x,x*.1],table([['宅地の種類',k],['面積',area+'㎡'],['特例適用前の評価額',fmt(x)+'万円']]));
});
add('giftTax',5,'贈与税：暦年課税',()=>{
 let a=R(10,20)*10,b=R(9,19)*10,base=a+b-110,r=base<=200?.1:.15,dc=base<=200?0:10;
 return q('同一年中に父・祖母から現金の贈与を受けた。一般税率を適用する暦年課税とし、他の贈与なし。贈与税額を求めよ。',base*r-dc,'万円',['同一年の受贈額を合算：'+fmt(a)+'＋'+fmt(b)+'＝'+fmt(a+b)+'万円','暦年課税の基礎控除110万円を引く：'+fmt(a+b)+'－110＝'+fmt(base)+'万円','速算表から税率'+fmt(r*100)+'％、控除額'+fmt(dc)+'万円を選ぶ。','贈与税額：'+fmt(base)+'×'+fmt(r)+'－'+fmt(dc)+'＝'+fmt(base*r-dc)+'万円'],[base*r,base,(a+b)*r],table([['父からの贈与',a+'万円'],['祖母からの贈与',b+'万円']])+table([['200万円以下','10％','0円'],['200万円超300万円以下','15％','10万円']],['基礎控除後の課税価格','税率','控除額']),2);
});
add('giftSpouse',5,'贈与税：配偶者控除',()=>{
 let val=R(23,45)*100;
 return q('婚姻期間20年以上等の要件を満たす配偶者から居住用不動産の贈与を受け、配偶者控除を最大限適用する。暦年課税の基礎控除も適用。他の贈与なし。基礎控除後の課税価格は？',val-2000-110,'万円',['居住用不動産の評価額：'+fmt(val)+'万円。要件を満たすので配偶者控除2,000万円を適用。','配偶者控除後：'+fmt(val)+'－2,000＝'+fmt(val-2000)+'万円','暦年課税の基礎控除110万円を引く：'+fmt(val-2000)+'－110＝'+fmt(val-2110)+'万円','問われているのは課税価格なので、税率は掛けません。'],[val-2000,val-110,(val-2110)*.1],table([['居住用不動産の評価額',fmt(val)+'万円']]));
});
// Original document-reading patterns inspired by the study screenshots.
// Diagram coordinates describe family relationships, not copied exam images.
const N=(x,y,label,state='存命')=>({x,y,label,state});
const E=(...lines)=>lines;
const family=(question,nodes,edges,height)=>({...question,visual:{kind:'family',nodes,edges,height}});
const doc=(title,content)=>'<p>【'+title+'】</p>'+content;
add('docCF',0,'資料：キャッシュフロー表',()=>{
 let income=[R(550,660),R(550,660),R(550,660)],living=[R(160,240),R(160,240),R(160,240)],housing=R(100,160),other=[R(70,140),R(70,140),R(70,140)];
 let net=income.map((v,i)=>v-living[i]-housing-other[i]),opening=R(500,1000),balance=[opening+net[0],0,0];balance[1]=balance[0]+net[1];balance[2]=balance[1]+net[2];
 let i=R(1,2), ask=!!R(0,1),answer=ask?balance[i]:net[i],rows=[['可処分所得',...income],['基本生活費',...living],['住居費',...income.map(()=>housing)],['その他の支出',...other],['年間収支',...net.map((x,j)=>!ask&&i===j?'（ア）':x)],['年末金融資産残高',...balance.map((x,j)=>ask&&i===j?'（ア）':!ask&&i===j?'—':x)]];
 return q('家計のキャッシュフロー表を読み、空欄（ア）に当てはまる金額を選んでみましょう。金融資産の運用益は考えません。',answer,'万円',ask?['空欄は'+i+'年後の年末金融資産残高。前年末の残高'+fmt(balance[i-1])+'万円を読む。','支出合計：'+fmt(living[i])+'＋'+fmt(housing)+'＋'+fmt(other[i])+'＝'+fmt(living[i]+housing+other[i])+'万円','当年の年間収支：'+fmt(income[i])+'－'+fmt(living[i]+housing+other[i])+'＝'+fmt(net[i])+'万円','年末残高：'+fmt(balance[i-1])+'＋'+fmt(net[i])+'＝'+fmt(answer)+'万円']:['空欄は'+i+'年後の年間収支。該当する列の数字を読む。','支出合計：'+fmt(living[i])+'＋'+fmt(housing)+'＋'+fmt(other[i])+'＝'+fmt(living[i]+housing+other[i])+'万円','年間収支＝可処分所得－支出合計：'+fmt(income[i])+'－'+fmt(living[i]+housing+other[i])+'＝'+fmt(answer)+'万円'],[ask?balance[i-1]:income[i]-living[i],ask?balance[i-1]-net[i]:housing+other[i],ask?net[i]:income[i]],doc('家計の見通し（単位：万円）',table(rows,['項目','今年','1年後','2年後'])));
});
add('docMedical',0,'資料：高額療養費の区分表',()=>{
 let salary=P([20,24,30,36,42,48,56,62,68,83,88,93]),total=R(100,180)*10000,row=salary>=83?0:salary>=53?1:salary>=28?2:3;
 let limits=[252600+(total-842000)*.01,167400+(total-558000)*.01,80100+(total-267000)*.01,57600],cap=limits[row],refund=total*.3-cap;
 return q('70歳未満の会社員のAさんが、1か月に下記の医療費を支払いました。資料で定めた自己負担限度額を使って、高額療養費として払い戻される金額を選んでみましょう。',refund,'円',['標準報酬月額'+salary+'万円は、資料の「'+['83万円以上','53～79万円','28～50万円','26万円以下'][row]+'」に該当します。','総医療費の3割が窓口負担：'+fmt(total)+'×0.3＝'+fmt(total*.3)+'円',...(row===3?['この区分の自己負担限度額は定額57,600円です。']:['限度額の括弧内：'+fmt(total)+'－'+fmt([842000,558000,267000][row])+'＝'+fmt(total-[842000,558000,267000][row])+'円','1％を掛ける：'+fmt(total-[842000,558000,267000][row])+'×0.01＝'+fmt((total-[842000,558000,267000][row])*.01)+'円','自己負担限度額：'+fmt([252600,167400,80100][row])+'＋'+fmt((total-[842000,558000,267000][row])*.01)+'＝'+fmt(cap)+'円']),'払い戻される金額は窓口負担－限度額：'+fmt(total*.3)+'－'+fmt(cap)+'＝'+fmt(refund)+'円'],[cap,total*.3,total*.3-limits[(row+1)%4]],doc('Aさんのデータ',table([['標準報酬月額',salary+'万円'],['総医療費（10割）',fmt(total)+'円'],['窓口での自己負担割合','3割']])+doc('計算用資料：自己負担限度額（1か月）',table([['83万円以上','252,600＋（総医療費－842,000）×1％'],['53～79万円','167,400＋（総医療費－558,000）×1％'],['28～50万円','80,100＋（総医療費－267,000）×1％'],['26万円以下','57,600円']],['標準報酬月額','限度額（円）']))+'<p>※問題内の表を使用します。世帯合算・多数回該当・他の医療費は考えません。</p>'));
});
add('docCoverage',1,'資料：遺族の必要保障額',()=>{
 let incomes=[R(18,30)*100,R(40,55)*100,R(5,12)*100],expenses=[R(2,5)*100,R(75,95)*100,R(23,40)*100,R(10,22)*100],asset=R(5,12)*100;
 let i=incomes.reduce((a,b)=>a+b),e=expenses.reduce((a,b)=>a+b),a=e-i-asset;
 return q('生命保険への加入を検討している家計です。資料から、遺族に必要となる死亡保障額を求めてみましょう。記載以外の条件は考えません。',a,'万円',['葬儀・生活・住居・教育費の支出を合計：'+expenses.map(fmt).join('＋')+'＝'+fmt(e)+'万円','給与等・公的年金・死亡退職金の収入を合計：'+incomes.map(fmt).join('＋')+'＝'+fmt(i)+'万円','支出－収入：'+fmt(e)+'－'+fmt(i)+'＝'+fmt(e-i)+'万円','表の下にある手持ち資産も引く：'+fmt(e-i)+'－'+fmt(asset)+'＝'+fmt(a)+'万円'],[e-i,e-incomes[0]-asset,e-i+asset],doc('遺族の収入・支出の総見込額',table([['収入','給与・その他',fmt(incomes[0])],['収入','公的年金',fmt(incomes[1])],['収入','死亡退職金',fmt(incomes[2])],['支出','葬儀費用',fmt(expenses[0])],['支出','生活費',fmt(expenses[1])],['支出','住居費',fmt(expenses[2])],['支出','教育費',fmt(expenses[3])]],['区分','項目','万円'])+'<p>※生活費には税金・社会保険料を含みます。<br>※別に金融資産 '+fmt(asset)+'万円があり、全額を活用します。</p>'));
});
add('docStock',2,'資料：株価指標と決算情報',()=>{
 let price=R(10,40)*100,eps=R(8,25)*10,bps=R(12,36)*100,div=R(4,12)*10;let lastEps=eps-R(1,5)*10,lastDiv=div-R(1,3)*10,lastBps=bps-R(1,4)*100,kind=R(0,3);
 let vals=stockValues(price,eps,bps,div);
 return q('A社の資料から、今期の予想値を使って'+STOCK_NAMES[kind]+'を計算してみましょう。小数第2位を四捨五入してください。',vals[kind],STOCK_UNITS[kind],['前期実績ではなく、今期予想の列を使います。',...stockSteps(kind,price,eps,bps,div,1)],[vals[(kind+1)%4],vals[(kind+2)%4],stockValues(price,lastEps,lastBps,lastDiv)[kind]],doc('A社の株価・決算データ',table([['現在の株価',price+'円']])+table([['1株当たり利益（EPS・円）',lastEps,eps],['1株当たり純資産（BPS・円）',lastBps,bps],['1株当たり年間配当金（円）',lastDiv,div]],['項目','前期実績','今期予想'])),1);
});
add('docRetire',3,'資料：退職金と勤続期間',()=>{
 let year=R(21,32),months=R(1,11),deduct=800+70*(year+1-20),pay=deduct+R(25,55)*20,a=(pay-deduct)/2;
 return q('会社員のAさんが定年退職しました。退職に関する資料と控除表を読み、所得税の退職所得の金額を選んでみましょう。',a,'万円',['勤続期間'+year+'年'+months+'か月は端数を切り上げ、'+(year+1)+'年。','20年を超える年数：'+(year+1)+'－20＝'+(year+1-20)+'年','退職所得控除：800＋70×'+(year+1-20)+'＝800＋'+fmt(70*(year+1-20))+'＝'+fmt(deduct)+'万円','退職一時金－控除：'+fmt(pay)+'－'+fmt(deduct)+'＝'+fmt(pay-deduct)+'万円','一般の退職所得は残額の1/2：'+fmt(pay-deduct)+'÷2＝'+fmt(a)+'万円'],[(pay-(deduct-70))/2,pay-deduct,deduct],doc('Aさんの退職データ',table([['受け取った退職一時金',fmt(pay)+'万円'],['勤続期間',year+'年'+months+'か月'],['役員としての勤続','なし'],['障害退職','該当しない'],['過去の退職金','なし'],['受給に関する申告書','提出済み']])+doc('参考：退職所得控除額',table([['20年以下','40万円×勤続年数（最低80万円）'],['20年超','800万円＋70万円×（勤続年数－20年）']],['勤続年数','控除額']))+'<p>※1年に満たない端数は1年に切上げます。</p>'));
});
add('docMaturity',3,'資料：満期保険金と一時所得',()=>{
 let premium=R(22,45)*10,profit=R(7,19)*10,pay=premium+profit,a=(profit-50)/2;
 return q('Aさんが養老保険の満期保険金を一時金で受け取りました。所得税の総所得金額に算入される金額を求めてみましょう。他の一時所得はありません。',a,'万円',['満期保険金－払込保険料：'+fmt(pay)+'－'+fmt(premium)+'＝'+fmt(profit)+'万円','一時所得の特別控除50万円：'+fmt(profit)+'－50＝'+fmt(profit-50)+'万円','総所得への算入額は1/2：'+fmt(profit-50)+'÷2＝'+fmt(a)+'万円'],[profit-50,profit/2,profit],doc('保険契約の内容',table([['保険種類','養老保険'],['保険期間',R(10,20)+'年'],['契約者・保険料負担者','Aさん'],['満期保険金の受取人','Aさん'],['満期保険金',fmt(pay)+'万円'],['払込保険料総額',fmt(premium)+'万円']])+'<p>※金融類似商品に該当しません。</p>'));
});
add('docEstate',4,'資料：敷地と道路制限',()=>normalLotQuestion(!!R(0,1),true));
add('familyAsc',5,'家系図：直系尊属の順位',()=>{
 let alive=P(['母','父']),dead=alive==='母'?'父':'母',total=R(20,55)*300,ask=!!R(0,1),a=ask?total*2/3:total/3;
 return family(q('下の家系図を見て、法定相続分どおりに遺産を分けたときの'+(ask?'配偶者':'存命の'+alive)+'の取得額はいくらでしょうか？ 子・孫はおらず、図にない相続関係は考えません。',a,'万円',['子・孫がいないため、第2順位の直系尊属が相続人。近い世代の'+alive+'が存命なので、祖父母は相続人になりません。','配偶者は2/3、'+alive+'は1/3です。父母の代襲相続はありません。','配偶者：'+fmt(total)+'×2÷3＝'+fmt(total*2/3)+'万円','存命の'+alive+'：'+fmt(total)+'÷3＝'+fmt(total/3)+'万円'],[total/2,total/6,total*3/4],table([['遺産総額',fmt(total)+'万円']])),
 [N(86,35,'父方祖父','先に死亡'),N(248,35,'父方祖母'),N(472,35,'母方祖父','先に死亡'),N(634,35,'母方祖母'),N(167,145,'父',dead==='父'?'先に死亡':'存命'),N(553,145,'母',dead==='母'?'先に死亡':'存命'),N(270,253,'Aさん','被相続人'),N(450,253,'配偶者')],
 E([142,35,192,35],[167,35,167,119],[528,35,578,35],[553,35,553,119],[223,145,497,145],[360,145,360,205],[270,205,360,205],[270,205,270,227],[326,253,394,253]),286);
});
add('familyChild',5,'家系図：子と孫の代襲相続',()=>{
 let refuse=!!R(0,1),total=R(12,50)*800,target=P(['配偶者','長男','孫B']),a=target==='配偶者'?total/2:target==='長男'?total/(refuse?2:4):refuse?0:total/8;
 return family(q('次の家系図で、'+target+'が法定相続分に従って取得する金額を選んでみましょう。図にない相続人はいません。',a,'万円',refuse?['配偶者と長男が相続人。次男の相続放棄は代襲の原因になりません。','配偶者1/2、長男1/2：それぞれ'+fmt(total)+'÷2＝'+fmt(total/2)+'万円','孫B・孫Cは0円。']:['配偶者1/2：'+fmt(total)+'÷2＝'+fmt(total/2)+'万円','子のグループ1/2：'+fmt(total/2)+'万円','長男と次男の2系統で分ける：'+fmt(total/2)+'÷2＝'+fmt(total/4)+'万円','次男の取り分を孫B・孫Cで分ける：'+fmt(total/4)+'÷2＝'+fmt(total/8)+'万円ずつ。'],[total/4,total/8,total/3,total/2,0],table([['遺産総額',fmt(total)+'万円']])),
 [N(270,35,'Aさん','被相続人'),N(450,35,'配偶者'),N(170,145,'長男'),N(500,145,'次男',refuse?'相続放棄':'先に死亡'),N(420,255,'孫B'),N(580,255,'孫C')],
 E([326,35,394,35],[360,35,360,87],[170,87,500,87],[170,87,170,119],[500,87,500,119],[500,171,500,202],[420,202,580,202],[420,202,420,229],[580,202,580,229]),288);
});
add('familySibling',5,'家系図：兄弟姉妹と甥・姪',()=>{
 let total=R(12,40)*800,target=P(['配偶者','姉','甥B','姪C']),a=target==='配偶者'?total*3/4:target==='姉'?total/8:total/16;
 return family(q('Aさんに子・孫や存命の直系尊属はいません。家系図を読み、'+target+'の法定相続分に応じた取得額を考えてみましょう。兄弟姉妹は全血で、図以外の相続人はいません。',a,'万円',['子・孫や直系尊属がいないので兄弟姉妹が第3順位。配偶者は3/4、兄弟姉妹のグループは1/4。','配偶者：'+fmt(total)+'×3÷4＝'+fmt(total*3/4)+'万円','兄弟姉妹全体：'+fmt(total)+'÷4＝'+fmt(total/4)+'万円。姉・弟2系統で分ける：'+fmt(total/4)+'÷2＝'+fmt(total/8)+'万円','弟は先に死亡したため、その分を甥B・姪Cが代襲：'+fmt(total/8)+'÷2＝'+fmt(total/16)+'万円ずつ。'],[total/4,total/8,total/16,total/2,total*3/4],table([['遺産総額',fmt(total)+'万円']])),
 [N(270,35,'父','先に死亡'),N(450,35,'母','先に死亡'),N(80,145,'姉'),N(230,145,'Aさん','被相続人'),N(390,145,'配偶者'),N(570,145,'弟','先に死亡'),N(490,255,'甥B'),N(650,255,'姪C')],
 E([326,35,394,35],[360,35,360,87],[80,87,570,87],[80,87,80,119],[230,87,230,119],[570,87,570,119],[286,145,334,145],[570,171,570,203],[490,203,650,203],[490,203,490,229],[650,203,650,229]),288);
});
// New original document-reading drills: transfer income, same-category insurance premiums,
// and public survivor pension eligibility. Figures and dates are generated for each question.
add('docHomeTransfer',4,'資料：居住用財産の譲渡所得',()=>{
 const short=!!R(0,1),saleYear=2026,buyYear=short?2021:R(2018,2020),buyMonth=R(2,6),buyDay=R(1,28),saleMonth=R(8,12),saleDay=R(1,28);
 const cost=R(36,68)*100,gain=R(32,49)*100,price=cost+gain,taxable=gain-3000,rate=short?30:15,tax=taxable*rate/100;
 const buy=buyYear+'年'+buyMonth+'月'+buyDay+'日',sale=saleYear+'年'+saleMonth+'月'+saleDay+'日';
 const formula=r=>'（'+fmt(price)+'－'+fmt(cost)+'－3,000）×'+r+'％＝'+fmt(taxable*r/100)+'万円';
 const answer=formula(rate),wrong=formula(short?15:30),wrongOrder='（'+fmt(price)+'－'+fmt(cost)+'）×'+P([15,30])+'％－3,000≦0　∴0万円';
 const years=saleYear-buyYear-1;
 const steps=[
  '判定日は売却日ではなく、売却年の1月1日（'+saleYear+'年1月1日）です。',
  '取得日は'+buy+'。判定日には満'+years+'年経過しているため、5年'+(short?'以下の短期譲渡所得（売却日には5年を超えていても短期です）。':'超の長期譲渡所得です。'),
  '資料から、所得税率は'+rate+'％。小数にすると'+fmt(rate/100)+'です。',
  '譲渡による利益＝譲渡価額－（取得費＋譲渡費用）：'+fmt(price)+'－'+fmt(cost)+'＝'+fmt(gain)+'万円。',
  '3,000万円特別控除は税額ではなく、利益から引きます：'+fmt(gain)+'－3,000＝'+fmt(taxable)+'万円。',
  '課税譲渡所得に税率を掛ける：'+fmt(taxable)+'×'+fmt(rate/100)+'＝'+fmt(tax)+'万円。'
 ];
 return {stem:'Aさんが購入して住んでいた土地付き住宅を第三者に売却しました。資料に基づき、譲渡に係る所得税額の計算として正しいものを選んでみましょう。3,000万円の特別控除の要件を満たすものとし、軽減税率・その他の特例・住民税・復興特別所得税は考えません。選択肢の金額は万円単位です。',ans:answer,unit:'',steps,why:steps.join('\n'),options:shuffle([answer,wrong,wrongOrder]),data:doc('住宅の売却に関する資料',table([['住宅の取得日',buy],['住宅の売却日',sale],['譲渡価額',fmt(price)+'万円'],['取得費（減価償却反映済み）と譲渡費用の合計',fmt(cost)+'万円']]))+doc('土地・建物の譲渡に係る所得税率',table([['長期譲渡所得','15％'],['短期譲渡所得','30％']],['区分','所得税率']))};
});
function generalPremiumDeduct(p,old){
 const bounds=old?[25000,50000,100000]:[20000,40000,80000],base=old?[12500,25000,50000]:[10000,20000,40000],money=x=>fmt(x)+'円';
 if(p<=bounds[0])return {value:p,step:money(p)+'は'+money(bounds[0])+'以下なので、全額を控除：'+money(p)+'。'};
 if(p<=bounds[1])return {value:p/2+base[0],step:money(p)+'÷2＋'+fmt(base[0])+'＝'+fmt(p/2)+'＋'+fmt(base[0])+'＝'+money(p/2+base[0])+'。'};
 if(p<=bounds[2])return {value:p/4+base[1],step:money(p)+'÷4＋'+fmt(base[1])+'＝'+fmt(p/4)+'＋'+fmt(base[1])+'＝'+money(p/4+base[1])+'。'};
 return {value:base[2],step:money(p)+'は'+money(bounds[2])+'超なので、上限'+money(base[2])+'。'};
}
add('docLifeDedSame',1,'資料：生命保険料控除（同区分・新旧契約）',()=>{
 const type=P(['new','new','new','old','mixed','mixed']),oldA=type!=='new',oldB=type==='old';
 const yearA=oldA?R(2002,2011):R(2012,2022),yearB=oldB?R(2001,2011):R(2012,2024);
 const p1=R(12,94)*1000,p2=R(8,86)*1000,ent1=generalPremiumDeduct(p1,oldA),ent2=generalPremiumDeduct(p2,oldB),sum=p1+p2,allOld=generalPremiumDeduct(sum,true),allNew=generalPremiumDeduct(sum,false);
 const steps=['2件とも控除の種類は「一般生命保険料控除」です。契約の本数ではなく、控除の区分と契約日を確認します。','A契約は'+yearA+'年締結の'+(oldA?'旧':'新')+'契約、B契約は'+yearB+'年締結の'+(oldB?'旧':'新')+'契約です。2012年1月1日が境目です。'];
 let ans;
 if(type!=='mixed'){
  const same=oldA?allOld:allNew;ans=same.value;
  steps.push('同じ区分・同じ新旧区分なので、保険料を先に合算：'+fmt(p1)+'＋'+fmt(p2)+'＝'+fmt(sum)+'円。','合算した金額を'+(oldA?'旧':'新')+'契約の表に当てはめる。'+same.step,'各契約で別々に控除額を計算して足すのではありません。この一般生命保険料控除額は'+fmt(ans)+'円です。');
 }else{
  const both=Math.min(40000,ent1.value+ent2.value);ans=Math.max(ent1.value,ent2.value,both);
  steps.push('旧契約だけの場合：'+ent1.step,'新契約だけの場合：'+ent2.step,'併用する場合は4万円まで：'+fmt(ent1.value)+'＋'+fmt(ent2.value)+'＝'+fmt(ent1.value+ent2.value)+'円 → '+fmt(both)+'円。','旧契約のみ・新契約のみ・併用のうち最大額を選ぶ：'+fmt(ent1.value)+'円／'+fmt(ent2.value)+'円／'+fmt(both)+'円 → '+fmt(ans)+'円。');
 }
 const boundsOld=[['25,000円以下','全額'],['25,000円超～50,000円以下','支払額×1/2＋12,500円'],['50,000円超～100,000円以下','支払額×1/4＋25,000円'],['100,000円超','50,000円']];
 const boundsNew=[['20,000円以下','全額'],['20,000円超～40,000円以下','支払額×1/2＋10,000円'],['40,000円超～80,000円以下','支払額×1/4＋20,000円'],['80,000円超','40,000円']];
 return q('Aさんの2026年分の所得税における一般生命保険料控除額として、最も大きくなる金額を選んでみましょう。23歳未満の扶養親族はおらず、記載以外の保険契約・契約変更・配当金・割戻金はありません。',ans,'円',steps,[ent1.value+ent2.value,type==='old'?allNew.value:allOld.value,ent1.value,ent2.value,p1+p2],doc('2件の生命保険契約',table([['保険種類','終身保険','定期保険'],['契約日',yearA+'年'+R(1,12)+'月'+R(1,28)+'日',yearB+'年'+R(1,12)+'月'+R(1,28)+'日'],['保険料負担者・被保険者','Aさん','Aさん'],['死亡保険金受取人','配偶者','配偶者'],['控除の区分','一般生命保険料','一般生命保険料'],['年間支払保険料',fmt(p1)+'円',fmt(p2)+'円']],['項目','A契約','B契約']))+doc('旧契約（2011年12月31日以前）',table(boundsOld,['年間支払保険料','控除額']))+doc('新契約（2012年1月1日以後）',table(boundsNew,['年間支払保険料','控除額']))+'<p>※新旧を併用するときのこの区分の上限は40,000円。旧契約のみ・新契約のみと比較します。</p>');
});
add('docSurvivorPension',0,'資料：遺族年金・中高齢寡婦加算',()=>{
 const caseType=P(['widow','widow','widow','child','younger']),wifeAge=caseType==='younger'?R(32,39):R(43,59),husbandAge=caseType==='younger'?R(38,43):R(46,59);
 const childAge=caseType==='child'?R(7,17):caseType==='younger'?null:R(20,25),joinAge=R(21,22),firstMonths=(joinAge-20)*12;
 const pensionOnly='遺族厚生年金のみが支給される。',widow='遺族厚生年金が支給され、中高齢寡婦加算が付く。',both='遺族基礎年金と遺族厚生年金が支給される。',lump='死亡一時金と遺族厚生年金が支給される。';
 const answer=caseType==='child'?both:caseType==='widow'?widow:pensionOnly;
 const steps=[
  '夫は死亡時に厚生年金保険の被保険者で、保険料納付などの支給要件を満たしています。生計を維持されていた妻は遺族厚生年金の対象です。',
  '遺族基礎年金の対象となる子は、18歳に達した年度末まで、または障害等級1・2級に該当する20歳未満の子です。',
  childAge===null?'妻には子がいないため、遺族基礎年金は支給されません。':caseType==='child'?'子は'+childAge+'歳で対象年齢のため、妻は遺族基礎年金も受給できます。':'子は'+childAge+'歳で障害もないため対象外。妻には遺族基礎年金は支給されません。',
  caseType==='widow'?'夫の死亡時に妻は'+wifeAge+'歳（40歳以上65歳未満）で、遺族基礎年金の対象となる子がいないため、中高齢寡婦加算が付きます。':caseType==='child'?'妻は遺族基礎年金を受給できるので、現時点では中高齢寡婦加算は付きません。':'妻は'+wifeAge+'歳で死亡時に40歳未満、対象となる子もいないため、中高齢寡婦加算は付きません。',
  '死亡一時金は第1号被保険者として保険料を納めた期間が原則36か月以上必要です。夫の第1号期間は'+firstMonths+'か月なので対象外です。',
  'したがって、死亡時点で妻について正しいのは「'+answer+'」です。'
 ];
 const options=shuffle([answer,...shuffle([widow,both,lump,pensionOnly].filter(x=>x!==answer)).slice(0,2)]);
 return {stem:'会社員のAさんが2026年に死亡したと仮定します。次の家族・年金加入の資料から、死亡直後に妻に支給される公的年金等として適切なものを選んでみましょう。夫の保険料納付等の受給要件は満たされ、家族は夫に生計を維持されています。子に障害はなく未婚で、記載以外の子はいません。',ans:answer,unit:'',steps,why:steps.join('\n'),data:doc('死亡時点の家族',table([['本人（夫）',husbandAge+'歳・会社員'],['妻',wifeAge+'歳・専業主婦'],['子',childAge===null?'なし':childAge+'歳（障害なし）']]))+doc('夫の年金加入歴',table([['20歳～'+joinAge+'歳','国民年金第1号（全期間納付）'],[joinAge+'歳～'+husbandAge+'歳（死亡時）','厚生年金保険に継続加入']],['期間','加入区分']))+'<p>※第1号期間はちょうど'+firstMonths+'か月。死亡時までの加入歴に空白期間はありません。</p>',visual:{kind:'pensionTimeline',joinAge,husbandAge},options};
});

// Fictional company data: combine record-date dividends with an annual EPS lookup.
add('docStockDividend',2,'資料：保有期間の配当金・1株当たり利益（EPS）',()=>{
 const year=2025,sharesPerUnit=100,units=P([1,1,1,2,3]),shares=units*sharesPerUnit;
 const period=P(['both','both','spring','autumn']),buyMonth=period==='autumn'?R(4,6):R(1,2),sellMonth=period==='spring'?R(5,8):R(10,11),buyDay=R(5,20),sellDay=R(5,20);
 const buy=year+'年'+buyMonth+'月'+buyDay+'日',sell=year+'年'+sellMonth+'月'+sellDay+'日';
 const march=R(5,15)*10,sep=P([30,40,50,60,70,80,90,100,110].filter(v=>v!==march)),prevSep=P([20,30,40,50,60,70,80,90].filter(v=>v!==sep)),nextMarch=R(6,17)*10;
 const annual=prevSep+march,priorAnnual=R(5,17)*10,forecastAnnual=sep+nextMarch;
 const prevEPS=R(1800,5400)/10,eps=round(prevEPS+R(100,2200)/10,1),forecastEPS=round(eps+R(80,1200)/10,1),epsFmt=x=>Number(x).toLocaleString('ja-JP',{minimumFractionDigits:1,maximumFractionDigits:1});
 // Distinct financial years and dividend record dates; periods never cross a settlement-date boundary.
 const records=[{label:'2024年9月30日',month:9,year:2024,d:prevSep},{label:'2025年3月31日',month:3,year:2025,d:march},{label:'2025年9月30日',month:9,year:2025,d:sep},{label:'2026年3月31日',month:3,year:2026,d:nextMarch}];
 const held=records.filter(r=>r.year===year&&r.month>=buyMonth&&r.month<sellMonth),perShare=held.reduce((s,r)=>s+r.d,0),dividend=perShare*shares;
 const wrongAmount=[annual*shares,march*shares,sep*shares,(march+sep)*shares,perShare].find(v=>v!==dividend);
 const choice=(d,e)=>'（ア）'+fmt(d)+'円　（イ）'+epsFmt(e)+'円';
 const answer=choice(dividend,eps),steps=[
  '売買単位は'+sharesPerUnit+'株。'+units+'単元なので保有株数は'+sharesPerUnit+'×'+units+'＝'+fmt(shares)+'株です。',
  '保有期間は'+buy+'から'+sell+'まで。配当金は、この期間に入っている権利確定日の実績だけを拾います。',
  ...held.map(r=>'対象：'+r.label+'、1株当たり配当金'+fmt(r.d)+'円。'),
  '1株当たりの配当金合計：'+held.map(r=>fmt(r.d)).join('＋')+'＝'+fmt(perShare)+'円。',
  '（ア）受取配当金（税引前）：'+fmt(perShare)+'円×'+fmt(shares)+'株＝'+fmt(dividend)+'円。年間配当金の列は決算期ごとの合計なので、保有期間と一致するとは限りません。',
  '（イ）業績表の「2025年3月期・実績」の行と「1株当たり利益（EPS）」の列を確認すると、'+epsFmt(eps)+'円です。年間配当金や予想値との取り違えに注意しましょう。'
 ];
 const vol=R(12,26)*1000;
 const data=doc('架空企業・みなと精機（学習用の株式資料）',table([['決算期','3月'],['売買単位',sharesPerUnit+'株'],['発行済株式数','100万株']]))+
 doc('業績・1株指標',table([
 ['2024年3月期（実績）',fmt(vol),epsFmt(prevEPS),fmt(priorAnnual)],
 ['2025年3月期（実績）',fmt(vol+R(1,5)*1000),epsFmt(eps),fmt(annual)],
 ['2026年3月期（予想）',fmt(vol+R(6,10)*1000),epsFmt(forecastEPS),fmt(forecastAnnual)]
 ],['決算期','売上高（百万円）','1株当たり利益（EPS・円）','1株当たり年間配当金（円）']))+
 doc('配当金の内訳',table(records.map((r,i)=>[r.label,i%2===0?'中間':'期末',fmt(r.d),i===3?'予想':'実績']),['権利確定日','区分','1株当たり配当金（円）','実績・予想']))+
 doc('取引の内容',table([['購入',buy+'・'+units+'単元'],['売却',sell+'・全株']]))+
 '<p>※権利確定日に当該株式を保有していれば、その配当を受け取れるものとします。売買の受渡日・税金・手数料は考慮しません。</p>';
 return {stem:'資料を読み、（ア）・（イ）に当てはまる金額の組合せを選んでみましょう。（ア）取引の保有期間中に権利を得る配当金の総額（税引前）。（イ）2025年3月期の実績における1株当たり利益（EPS）。',ans:answer,unit:'',data,steps,why:steps.join('\n'),options:shuffle([answer,choice(wrongAmount,eps),choice(dividend,prevEPS)])};
});

function softenProblem(s){return String(s).replace(/求めよ。/g,'求めてみましょう。').replace(/選べ。/g,'選んでみましょう。').replace(/はいくらか。/g,'はいくらでしょうか？').replace(/はどれか。/g,'はどれでしょうか？').replace(/は？/g,'はどれでしょうか？').replace(/求めなさい。/g,'求めてみましょう。').replace(/最も適切なものを選べ/g,'最も適切なものを選んでみましょう');}
function generate(t){let r=t.make();return {...r,stem:softenProblem(r.stem),id:t.id,group:t.group,name:t.name};}
if(typeof module!=='undefined')module.exports={T,GROUPS,QUOTA,generate,fmt,softenProblem};

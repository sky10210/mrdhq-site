export async function onRequest(context) {
 const response=await context.next();
 if(!response.headers.get('content-type')?.includes('text/html') || response.status!==200) return response;
 return new HTMLRewriter().on('body',{element(e){e.append('<script defer src="/assets/classroom-timer.js"></script>',{html:true})}}).transform(response);
}

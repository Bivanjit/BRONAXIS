export type RouteMeta={path:string;title:string;description:string;ogDescription?:string;noindex?:boolean}
export const ROUTES:RouteMeta[]=[
 {path:'/',title:'BRONAXIS | AI Automation, Software and Digital Systems',description:'BRONAXIS builds practical AI automation, software, security assessments and digital systems for teams that want to work better.',ogDescription:'Practical automation, thoughtful software and digital systems built for real work.'},
 {path:'/privacy',title:'Privacy | BRONAXIS',description:'What BRONAXIS collects through this website, why, how long it is kept, and how to have it removed.'},
 {path:'/terms',title:'Terms | BRONAXIS',description:'The terms that apply to this website and to BRONAXIS engagements, including the authorization required for security testing.'}
]
export const NOT_FOUND_ROUTE:RouteMeta={path:'/404',title:'Page not found | BRONAXIS',description:'That page does not exist. Head back to the BRONAXIS homepage.',noindex:true}
export function resolveRoute(path:string):RouteMeta{return ROUTES.find(route=>route.path===path)??NOT_FOUND_ROUTE}
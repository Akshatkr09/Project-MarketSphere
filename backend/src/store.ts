import { randomUUID } from 'node:crypto';
export type Role='CUSTOMER'|'SELLER'|'ADMIN';
export type Product={id:string,title:string,description:string,category:string,price:number,stock:number,sellerId:string,active:boolean};
export type User={id:string,name:string,email:string,role:Role};
export type Order={id:string,customerId:string,status:'PAID'|'CANCELLED'|'REFUNDED',total:number,items:{productId:string,title:string,quantity:number,unitPrice:number}[],paymentRef:string,createdAt:string};
export const users:User[]=[
{id:'u-customer',name:'Demo Customer',email:'customer@marketsphere.local',role:'CUSTOMER'},
{id:'u-seller',name:'Demo Seller',email:'seller@marketsphere.local',role:'SELLER'},
{id:'u-admin',name:'Marketplace Admin',email:'admin@marketsphere.local',role:'ADMIN'}
];
export const products:Product[]=[
{id:'p-1',title:'Minimal Desk Lamp',description:'Warm LED lamp for a focused workspace.',category:'Home',price:1299,stock:12,sellerId:'u-seller',active:true},
{id:'p-2',title:'Everyday Backpack',description:'Lightweight 20L backpack with laptop sleeve.',category:'Accessories',price:1899,stock:8,sellerId:'u-seller',active:true},
{id:'p-3',title:'Wireless Headphones',description:'Over-ear headphones with comfortable cushions.',category:'Electronics',price:2499,stock:5,sellerId:'u-seller',active:true},
{id:'p-4',title:'Ceramic Coffee Set',description:'Two handmade-style ceramic cups.',category:'Home',price:799,stock:15,sellerId:'u-seller',active:true}
];
export const orders:Order[]=[];
export const movements:{id:string,productId:string,delta:number,reason:string,reference:string}[]=[];
export const newId=()=>randomUUID();

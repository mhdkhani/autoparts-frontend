import { Shop } from "@front/home/Shop";
import { StoreHeader } from "@front/components/StoreHeader";
import { Hero } from "@front/home/Hero";
import { PartRequest } from "@front/home/PartRequest";
import { Categories } from "@front/home/Categories";
import { Offers } from "@front/home/Offers";
import { Maintenance } from "@front/home/Maintenance";
import { Teaser, Trust } from "@front/home/CinematicSection";
import { TopProducts } from "@front/home/TopProducts";
import { Essentials } from "@front/home/Essentials";
import { Magazine } from "@front/home/Magazine";
import { StoreFooter } from "@front/components/StoreFooter";
import { PageMotion } from "@front/home/PageMotion";

export default function Home() {
  return (
    <Shop>
      <div className="progress" />
      <StoreHeader homePage />
      <main>
        <Hero />
        <PartRequest />
        <Categories />
        <Offers />
        <Teaser />
        <Maintenance />
        <TopProducts />
        <Trust />
        <Essentials />
        <Magazine />
      </main>
      <StoreFooter homePage />
      <PageMotion />
    </Shop>
  );
}

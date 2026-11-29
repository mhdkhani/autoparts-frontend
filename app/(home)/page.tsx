import { Shop } from "@front/home/Shop";
import { StoreHeader } from "@front/home/StoreHeader";
import { Hero } from "@front/home/Hero";
import { PartRequest } from "@front/home/PartRequest";
import { Categories } from "@front/home/Categories";
import { Maintenance } from "@front/home/Maintenance";
import { Teaser, Trust } from "@front/home/CinematicSection";
import { TopProducts } from "@front/home/TopProducts";
import { Essentials } from "@front/home/Essentials";
import { Magazine } from "@front/home/Magazine";
import { StoreFooter } from "@front/home/StoreFooter";
import { PageMotion } from "@front/home/PageMotion";

export default function Home() {
  return (
    <Shop>
      <div className="progress" />
      <StoreHeader />
      <main>
        <Hero />
        <PartRequest />
        <Categories />
        <Maintenance />
        <Teaser />
        <TopProducts />
        <Trust />
        <Essentials />
        <Magazine />
      </main>
      <StoreFooter />
      <PageMotion />
    </Shop>
  );
}

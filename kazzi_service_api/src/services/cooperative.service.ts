import { AppDataSource } from "../config/database";
import { Cooperative } from "../models/Cooperative.model";

export class CooperativeService {
    private cooperativeRepository = AppDataSource.getRepository(Cooperative);

    /**
     * Récupérer toutes les coopératives avec leurs membres
     */
    async getAllCooperatives(): Promise<Cooperative[]> {
        return await this.cooperativeRepository.find({
            relations: {
                members: {
                    user: true,
                },
            },
        });
    }

    /**
     * Récupérer une coopérative par ID
     */
    async getCooperativeById(id: string): Promise<Cooperative | null> {
        return await this.cooperativeRepository.findOne({
            where: { id },
            relations: {
                members: {
                    user: true,
                },
            },
        });
    }

    /**
     * Créer une nouvelle coopérative
     */
    async createCooperative(data: Partial<Cooperative>): Promise<Cooperative> {
        const cooperative = this.cooperativeRepository.create(data);
        return await this.cooperativeRepository.save(cooperative);
    }

    /**
     * Mettre à jour une coopérative
     */
    async updateCooperative(id: string, data: Partial<Cooperative>): Promise<Cooperative | null> {
        const cooperative = await this.cooperativeRepository.findOne({ where: { id } });
        
        if (!cooperative) {
            return null;
        }

        Object.assign(cooperative, data);
        return await this.cooperativeRepository.save(cooperative);
    }

    /**
     * Supprimer une coopérative
     */
    async deleteCooperative(id: string): Promise<boolean> {
        const result = await this.cooperativeRepository.delete(id);
        return result.affected !== 0;
    }
}

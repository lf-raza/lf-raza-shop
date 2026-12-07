import '../styles/Reviews.css';
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

function Reviews() {
    const [reviews, setReviews] = useState([]);

    useEffect(() => {
        const getReviews = async () => {
            const { data, error } = await supabase
                .from("reviews")
                .select("id, rating, comment, first_name, last_name")
                .eq("status", "approved");

            if (error) {
                console.error(error);
                return;
            }

            setReviews(data ?? []);
        };

        getReviews();
    }, []);

    return (
        <section className="Reviews">
            <h2>Avis Clients</h2>

            <div className="list_reviews">
                {reviews.map((review) => {
                    const firstName = review.first_name?.trim();
                    const initial = review.last_name?.trim().charAt(0).toUpperCase();

                    const displayName = [
                        firstName,
                        initial ? `${initial}.` : null
                    ].filter(Boolean).join(" ") || "Client";

                    return (
                        <div key={review.id} className="review_item">

                            <p className="review_name">{displayName}</p>

                            <p>{review.rating} ⭐</p>

                            <p>« {review.comment} »</p>

                        </div>
                    );
                })}
            </div>
        </section>
    );
}

export default Reviews;
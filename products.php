<?php

    header("Content-Type: application/json");

    require_once("database.php");
    
    $request_method = $_SERVER["REQUEST_METHOD"];
    switch ($request_method){

        case "GET":

            $sql = "SELECT * FROM products";
            $res = mysqli_query($conn, $sql);

            $data = mysqli_fetch_all($res);

            echo json_encode($data);

            break;

        case "POST":

            $DFU = json_decode(file_get_contents("php://input"), true);
            foreach ($DFU as $key=>$val) $$key = $val;


            for ($i=0;$i<$count;$i++) {

                $pid = $id + $i;
                $sql = "INSERT INTO products VALUES (
                    '$pid',
                    '$name',                
                    '$price',
                    '$discount',
                    '$taxes',
                    '$ads',
                    '$total',
                    '$category'
                )";
                mysqli_query($conn, $sql);

            }

            if ($conn->errno){

                echo json_encode([
                    "is_success" => false,
                    "message" => $conn->error
                ]);

            } else {

                echo json_encode([
                    "is_success" => true,
                    "message" => "Add product successfully"
                ]);

            }

            break;

        case "PUT":

            $DFU = json_decode(file_get_contents("php://input"), true);

            $pid = $DFU["id"];
            foreach ($DFU as $key=>$val) {

                $sql = "UPDATE `products` SET `$key` = '$val' WHERE `product_id` = '$pid'";
                mysqli_query($conn, $sql);

            }

            if ($conn->errno){

                echo json_encode([
                    "is_success" => false,
                    "message" => $conn->error
                ]);

            } else {

                echo json_encode([
                    "is_success" => true,
                    "message" => "Update product successfully"
                ]);

            }


            

            break;
        
        case "DELETE":

            $pid = (int) file_get_contents("php://input");
            $sql = "DELETE FROM products WHERE product_id = '$pid'";
            mysqli_query($conn, $sql);

            if ($conn->errno){

                echo json_encode([
                    "is_success" => false,
                    "message" => $conn->error
                ]);

            } else {

                echo json_encode([
                    "is_success" => true,
                    "message" => "delete product successfully"
                ]);

            }

            break;

        case "DELETEALL":

            $sql = "DELETE FROM products";
            mysqli_query($conn, $sql);

            if ($conn->errno){

                echo json_encode([
                    "is_success" => false,
                    "message" => $conn->error
                ]);

            } else {

                echo json_encode([
                    "is_success" => true,
                    "message" => "delete all products successfully"
                ]);

            }

            break;
        
        default:
            http_response_code(405);
            echo "this method is not allowed";

    }

    mysqli_close($conn);

?>
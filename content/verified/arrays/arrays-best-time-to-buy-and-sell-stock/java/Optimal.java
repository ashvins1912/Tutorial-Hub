import java.io.*;

public class Optimal {
    static int solve(int[] prices) {
        int best = 0;
        if (prices.length == 0) return 0;
        int lowest = prices[0];
        for (int price : prices) {
            lowest = Math.min(lowest, price);
            best = Math.max(best, price - lowest);
        }
        return best;
    }

    static int[] parse(String line) {
        line = line.trim();
        if (line.isEmpty()) return new int[0];
        String[] parts = line.split(",");
        int[] a = new int[parts.length];
        for (int i = 0; i < parts.length; i++) a[i] = Integer.parseInt(parts[i].trim());
        return a;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) out.append(solve(parse(line))).append('\n');
        System.out.print(out);
    }
}
